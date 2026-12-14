# Config Diff Check — AlfaOBD log and WK2 BCM backup comparison

A browser-only tool for comparing **AlfaOBD System ID logs** and **WK2 BCM `ConfigBackup_*.txt` HEX backups**.

- Upload two logs, two backups or one of each.
- Decode 826 WK2 Continental MY2020 BCM configuration options from HEX into AlfaOBD names and values.
- Changes first; choose **All** to see unchanged settings.
- Export CSV, or use permanent **System ID A / System ID B** text areas.
- Read-only: no ECU connection, vehicle writes or PROXI.
- Processing happens locally in your browser. Inputs are not sent to a server.

## Live site

[bodycmp.volkov.ing](https://bodycmp.volkov.ing) — Cloudflare Workers Assets; changes to main deploy automatically.

## Site assets

- `index.html`: comparison UI and legacy System ID reader.
- `wk2-site-decoder.js`: read-only browser parser for saved `62xxxx` UDS responses.
- `wk2-bcm-map.json`: model-specific WK2 BCM DID/bit/length/label/enum lookup.
- `.assetsignore`: includes only the browser app files.

## Usage

Choose a `BODY_CHRYSLER_Info*.log` file or `ConfigBackup_*.txt` on each side and click **Compare**. The tool detects the file format automatically. The default **Changes** view lists different values; **All** includes unchanged options. **Not comparable** shows missing entries.

Backups are checked for valid HEX, duplicate DIDs and missing required fields. Logs use the most complete System ID snapshot for the latest VIN.

## Important limitations

- The HEX map is specific to **WK2 Continental MY2020**, configuration variant `_14165`; other BCM variants may decode incorrectly.
- Mixed-format and different-date comparisons can show differences due to formatting or changes made between readings.
- Unknown manufacturer array codes are labeled as numeric codes rather than guessed.
- Diagnostic inputs and VINs are not included in the repository.
- Do not rely on this output alone for safety-critical vehicle configuration changes.
- Independent project; not affiliated with AlfaOBD or the manufacturer.
