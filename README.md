# esp-finder

Identify the email service provider (Google Workspace, Microsoft 365, Zoho, etc.) by inspecting the MX records of each address.

## Install

```bash
npm install
```

## Usage

```bash
node index.js input.csv output.csv [emailCol=email]
```

Adds an `esp` column. Per-domain results are cached.

## License

MIT