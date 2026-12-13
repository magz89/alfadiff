# Config Diff Check — AlfaOBD diagnostic log comparison

A free, browser-only tool for comparing **two textual AlfaOBD BCM diagnostic logs**.

- Read-only: never writes to vehicles.
- Files are processed locally in your browser; no upload server.
- Compares configuration values and highlights missing/non-comparable parameters.
- CSV export, sample data, and manual text-paste input.
- Works on GitHub Pages with no build step.

## GitHub Pages

1. Put `index.html`, `.nojekyll`, and `README.md` in the **root** of the repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select **main** and **/(root)**, then Save.
5. Your site will appear at `https://YOUR-USERNAME.github.io/REPOSITORY/`.

## Usage

Open the site, choose two `.log` / `.txt` files, click **Compare configurations**, inspect
the differences, and download the CSV. If file selection is blocked by an embedded browser,
expand **File selection blocked? Paste log text manually**.

## Limitations

- Supports selected text-log layouts; **binary ConfigBackup files are not supported**.
- Do not use output as the sole basis for safety-critical vehicle configuration changes.
- All available features are free; no registration or payment required.
- This is an independent project, not affiliated with AlfaOBD or vehicle manufacturers.

## Privacy

The free comparison runs fully in your browser. No diagnostic logs are included
in this repository. VIN and other identifiers may be present in your own files.

## Cloudflare Workers auto deployment

Cloudflare Workers Builds is connected to the `main` branch and uses `npx wrangler deploy`. Pushing commits to `main` triggers a deployment. The browser-based comparison remains free and read-only.
