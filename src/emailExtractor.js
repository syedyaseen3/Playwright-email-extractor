const { chromium } = require('playwright');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeObfuscatedEmails(text) {
  if (!text) {
    return '';
  }

  return text
    .replace(/\[(\s*)at(\s*)\]/gi, '@')
    .replace(/\((\s*)at(\s*)\)/gi, '@')
    .replace(/\sat\s/gi, '@')
    .replace(/\[(\s*)dot(\s*)\]/gi, '.')
    .replace(/\((\s*)dot(\s*)\)/gi, '.')
    .replace(/\sdot\s/gi, '.');
}

function extractEmailsFromText(text) {
  const emailRegex = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const normalizedText = normalizeObfuscatedEmails(text);
  const matches = normalizedText.match(emailRegex) || [];

  return matches.map((email) => email.toLowerCase());
}

async function extractEmailsFromUrls(urls, options = {}) {
  const {
    delayMsBetweenPages = 1000,
    timeoutMs = 30000,
    headless = false,
  } = options;

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext();
  const page = await context.newPage();

  const uniqueEmails = new Set();
  const visitedUrls = new Set();

  try {
    for (const url of urls) {
      if (!url || visitedUrls.has(url)) {
        continue;
      }

      visitedUrls.add(url);
      console.log(`[extract] Visiting: ${url}`);

      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
        await page.waitForTimeout(1200);

        const visibleText = await page.evaluate(() => document.body?.innerText || '');
        const foundEmails = extractEmailsFromText(visibleText);

        for (const email of foundEmails) {
          uniqueEmails.add(email);
        }
      } catch (error) {
        console.warn(`[extract] Failed URL "${url}": ${error.message}`);
      }

      await delay(delayMsBetweenPages);
    }
  } finally {
    await browser.close();
  }

  return Array.from(uniqueEmails);
}

module.exports = {
  extractEmailsFromText,
  extractEmailsFromUrls,
};
cd