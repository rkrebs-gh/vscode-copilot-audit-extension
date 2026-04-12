# Context Audit for Copilot

A VS Code chat participant extension that audits Copilot context hygiene.

## What it does

- Registers a sticky chat participant named `@audit`
- Detects whether `.copilotignore` exists
- Reads `.github/copilot-instructions.md` if present
- Sends a structured audit prompt to a Copilot language model
- Streams an audit score and improvement recommendations

## Usage

1. Build the extension:

   npm run compile

2. Press F5 to run an Extension Development Host.
3. In Copilot Chat, invoke `@audit` in your prompt.

### Example prompts

Copy and paste any of these into Copilot Chat:

- `@audit audit my current copilot instructions for token bloat`
- `@audit score my instruction hygiene and list top 3 fixes`
- `@audit check for contradictory or redundant rules in my instructions`
- `@audit analyze whether my context setup is clean or bloated`

## Install in other VS Code instances

Use the generated VSIX file from this folder:

- `vscode-copilot-audit-0.1.1.vsix`

### Option A: Install from VS Code UI

1. Open Extensions view.
2. Select the `...` menu.
3. Choose `Install from VSIX...`.
4. Pick `vscode-copilot-audit-0.1.1.vsix`.
5. Reload the window.

### Option B: Install from terminal

Run this command in each target environment:

```bash
code --install-extension /absolute/path/to/vscode-copilot-audit-0.1.1.vsix --force
```

### Home/Work/Devcontainer checklist

For each machine or environment:

1. Copy the VSIX to that machine (or rebuild it there).
2. Install with UI or `code --install-extension`.
3. Verify installation:

   ```bash
   code --list-extensions --show-versions | grep localdev.vscode-copilot-audit
   ```

4. Ensure `GitHub Copilot Chat` extension is installed.
5. Open Copilot Chat and run a prompt starting with `@audit`.

## Distribute via Git repository (recommended)

This repo includes a GitHub Actions workflow at `.github/workflows/release-vscode-copilot-audit.yml`.

How it works:

1. Push a version tag like `v0.1.1`.
2. GitHub Actions builds, lints, and packages the extension.
3. The workflow uploads the VSIX to a GitHub Release for that tag.

### Release steps

From the repository root:

```bash
git tag v0.1.1
git push origin v0.1.1
```

Then on each computer:

1. Download the VSIX from the GitHub Release page.
2. Install with:

   ```bash
   code --install-extension /absolute/path/to/vscode-copilot-audit-0.1.1.vsix --force
   ```

3. Verify with:

   ```bash
   code --list-extensions --show-versions | grep localdev.vscode-copilot-audit
   ```

## Development

- Compile once: `npm run compile`
- Watch mode: `npm run watch`
- Lint: `npm run lint`

## Notes

- This extension depends on `github.copilot-chat`.
- If no `.github/copilot-instructions.md` file exists, the audit uses fallback explanatory text.
