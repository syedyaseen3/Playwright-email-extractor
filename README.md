# Email Finder

Prototype CLI tool that uses Playwright to search for publicly visible email addresses related to a person and company.

## Prerequisites

- Node.js 18+ (Node 20 LTS recommended)
- npm (comes with Node.js)
- Internet connection (the tool performs live web searches)

## Installation

1. Install dependencies:

```bash
npm install
```

2. Install Playwright browser binaries (required at least once):

```bash
npx playwright install chromium
```

## Run the Project

From the project root (`email-finder`), run:

```bash
npm start -- "Full Name" "Company Name"
```

Example:

```bash
npm start -- "Jane Doe" "Acme Inc"
```

## Browser Mode Options

By default, the app runs in **headful** mode (visible browser).

You can override mode with one of these flags:

- `--headless`
- `--headful`
- `--headless=true`
- `--headless=false`

Examples:

```bash
npm start -- "Jane Doe" "Acme Inc" --headless
npm start -- "Jane Doe" "Acme Inc" --headful
```

## What the Script Does

1. Builds several search queries using name + company + keywords.
2. Scrapes search results and checks visible text for emails.
3. If no emails are found on search pages, visits the first few discovered URLs and scans those pages.
4. Prints found email addresses to the terminal.

## Expected Output

- Generated queries
- Discovered URLs
- Found email addresses (if any)
- If none are found: `No publicly visible email addresses found.`

## Troubleshooting

- If you get Playwright/browser errors, run:

```bash
npx playwright install chromium
```

- If command-line arguments are missing, use this format:

```bash
npm start -- "Full Name" "Company Name" [--headless|--headful|--headless=true|--headless=false]
```

## Project Structure

```text
email-finder/
  package.json
  src/
    emailExtractor.js
    input.js
    main.js
    queryGenerator.js
    searchScraper.js
```
