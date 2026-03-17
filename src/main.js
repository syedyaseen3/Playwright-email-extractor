const { getInputFromArgs } = require('./input');
const { generateQueries } = require('./queryGenerator');
const { scrapeSearchResults } = require('./searchScraper');
const { extractEmailsFromUrls } = require('./emailExtractor');

async function run() {
  try {
    const { fullName, companyName, headless } = getInputFromArgs();

    console.log(`Searching for: ${fullName} at ${companyName}`);
    console.log(`Browser mode: ${headless ? 'headless' : 'headful'}`);

    const queries = generateQueries(fullName, companyName);

    console.log('\nGenerated queries:\n');
    for (const query of queries) {
      console.log(`* ${query}`);
    }

    const searchResults = await scrapeSearchResults(queries, {
      perQueryLimit: 12,
      delayMsBetweenQueries: 900,
      headless,
    });

    const urls = searchResults.results.map((result) => result.url);
    const fallbackUrls = urls.slice(0, 3);

    console.log('\nDiscovered URLs:\n');
    for (const url of urls) {
      console.log(`* ${url}`);
    }

    let emails = searchResults.emailsFromSearchPages;

    if (emails.length > 0) {
      console.log('\nFound emails directly on search result pages.');
    } else {
      console.log('\nNo emails on search result pages. Falling back to first 3 result links.');

      console.log('\nFallback URLs:\n');
      for (const url of fallbackUrls) {
        console.log(`* ${url}`);
      }

      emails = await extractEmailsFromUrls(fallbackUrls, {
        delayMsBetweenPages: 1000,
        timeoutMs: 30000,
        headless,
      });
    }

    console.log('\nEmails found:');
    if (emails.length === 0) {
      console.log('No publicly visible email addresses found.');
      return;
    }

    for (const email of emails) {
      console.log(`[${email}](mailto:${email})`);
    }
  } catch (error) {
    console.error(`\nError: ${error.message}`);
    process.exitCode = 1;
  }
}

run();
