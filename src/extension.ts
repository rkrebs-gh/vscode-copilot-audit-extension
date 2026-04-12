import * as vscode from 'vscode';
import { getAuditPrompt } from './prompts';

export function activate(context: vscode.ExtensionContext) {
    const handler: vscode.ChatRequestHandler = async (
        request: vscode.ChatRequest,
        chatContext: vscode.ChatContext,
        stream: vscode.ChatResponseStream,
        token: vscode.CancellationToken
    ) => {
        try {
            // Find active workspaces
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (!workspaceFolders || workspaceFolders.length === 0) {
                stream.markdown("❌ No open workspace found. Please open a project to audit its context.");
                return;
            }

            stream.progress("Scanning workspace for context configurations...");

            // Check for .copilotignore
            const copilotIgnoreUris = await vscode.workspace.findFiles('.copilotignore', null, 1);
            const hasCopilotIgnore = copilotIgnoreUris.length > 0;

            // Check for .github/copilot-instructions.md
            const instructionUris = await vscode.workspace.findFiles('.github/copilot-instructions.md', null, 1);
            let instructionsText = "";

            if (instructionUris.length > 0) {
                const fileData = await vscode.workspace.fs.readFile(instructionUris[0]);
                instructionsText = new TextDecoder('utf-8').decode(fileData);
                stream.markdown(`*Found instructions file:* \`.github/copilot-instructions.md\` (${instructionsText.split('\n').length} lines)\n\n`);
            } else {
                instructionsText = "No .github/copilot-instructions.md file found. The user might be relying on global defaults or VS Code settings.";
                stream.markdown(`*No instructions file found.* (\`.github/copilot-instructions.md\`)\n\n`);
            }

            stream.progress("Analyzing instructions against hygiene filters...");

            // Select language model
            const [preferredModel] = await vscode.lm.selectChatModels({ vendor: 'copilot', family: 'gpt-4o' });
            let activeModel = preferredModel;

            if (!activeModel) {
                // Fallback to any copilot model if gpt-4o is missing.
                const fallbackModels = await vscode.lm.selectChatModels({ vendor: 'copilot' });
                activeModel = fallbackModels[0];
            }

            if (!activeModel) {
                stream.markdown("❌ Could not find a Copilot language model. Ensure GitHub Copilot Chat is active.");
                return;
            }

            // Construct LM messages
            const messages = [
                vscode.LanguageModelChatMessage.User(getAuditPrompt(hasCopilotIgnore)),
                vscode.LanguageModelChatMessage.User(`Here is the user's custom instruction file content:\n\n<instructions>\n${instructionsText}\n</instructions>`)
            ];

            // Send request to LLM
            const response = await activeModel.sendRequest(messages, {}, token);

            for await (const chunk of response.text) {
                stream.markdown(chunk);
            }

        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);
            stream.markdown(`\n\n**Error performing audit:** ${message}`);
        }
    };

    // Register the chat participant
    const participant = vscode.chat.createChatParticipant("context-audit.auditor", handler);
    participant.iconPath = new vscode.ThemeIcon('checklist');
    
    context.subscriptions.push(participant);
}

export function deactivate() {}
