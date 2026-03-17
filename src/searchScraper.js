const { chromium } = require('playwright');
const { extractEmailsFromText } = require('./emailExtractor');

const DUCKDUCKGO_URL = 'https://duckduckgo.com/?q=';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isConferenceQuery(query) {
  return /\b(?:conference|ocnference)\b/i.test(query);
}

async function scrapeQueryResults(page, query, perQueryLimit = 15) {
  const targetUrl = `${DUCKDUCKGO_URL}${encodeURIComponent(query)}`;
  console.log(`[search] Querying: ${query}`);

  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1200);

  const results = await page.$$eval('article[data-testid="result"], .result', (nodes) => {
    const extracted = [];

    for (const node of nodes) {
      const linkEl = node.querySelector('a[href]');
      const titleEl = node.querySelector('h2, [data-testid="result-title-a"]');
      const snippetEl = node.querySelector('[data-result="snippet"], .result__snippet, .OgdwYG6KE2qthn9XQWFC');

      if (!linkEl) {
        continue;
      }

      const url = linkEl.getAttribute('href') || '';
      const title = (titleEl ? titleEl.textContent : linkEl.textContent || '').trim();
      const snippet = (snippetEl ? snippetEl.textContent : '').trim();

      if (!url || url.startsWith('/')) {
        continue;
      }

      extracted.push({ title, url, snippet });
    }

    return extracted;
  });

  const searchPageText = await page.evaluate(() => document.body?.innerText || '');
  const emailsFromSearchPage = extractEmailsFromText(searchPageText);
  const emailsFromFirstConferenceResult = [];

  if (isConferenceQuery(query) && results.length > 0) {
    const firstResultUrl = results[0].url;

    try {
      console.log(`[search] Conference query: opening first result: ${firstResultUrl}`);

      const firstResultLink = page.locator('article[data-testid="result"] a[href], .result a[href]').first();

      try {
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
          firstResultLink.click({ timeout: 5000 }),
        ]);
      } catch (clickError) {
        console.warn(`[search] Click failed for first result, using direct navigation: ${clickError.message}`);
        await page.goto(firstResultUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      }

      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => null);
      await page.waitForTimeout(1500);

      const firstResultPageText = await page.evaluate(() => document.body?.innerText || '');
      const extractedFromFirstResult = extractEmailsFromText(firstResultPageText);

      for (const email of extractedFromFirstResult) {
        emailsFromFirstConferenceResult.push(email);
      }
    } catch (error) {
      console.warn(`[search] Failed first conference result "${firstResultUrl}": ${error.message}`);
    }
  }

  return {
    results: results.slice(0, perQueryLimit),
    emailsFromSearchPage,
    emailsFromFirstConferenceResult,
  };
}

async function scrapeSearchResults(queries, options = {}) {
  const {
    perQueryLimit = 15,
    delayMsBetweenQueries = 750,
    headless = false,
  } = options;

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext();
  const page = await context.newPage();

  const uniqueByUrl = new Map();
  const emailsOnSearchPages = new Set();

  try {
    for (const query of queries) {
      try {
        const {
          results: queryResults,
          emailsFromSearchPage,
          emailsFromFirstConferenceResult,
        } = await scrapeQueryResults(page, query, perQueryLimit);

        for (const email of [...emailsFromSearchPage, ...emailsFromFirstConferenceResult]) {
          emailsOnSearchPages.add(email);
        }

        for (const result of queryResults) {
          if (!uniqueByUrl.has(result.url)) {
            uniqueByUrl.set(result.url, result);
          }
        }

        await delay(delayMsBetweenQueries);
      } catch (error) {
        console.warn(`[search] Failed query "${query}": ${error.message}`);
      }
    }
  } finally {
    await browser.close();
  }

  return {
    results: Array.from(uniqueByUrl.values()),
    emailsFromSearchPages: Array.from(emailsOnSearchPages),
  };
}

module.exports = {
  scrapeSearchResults,
};
