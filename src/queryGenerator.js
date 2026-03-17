function generateQueries(fullName, companyName) {
  const searchTerms = [
    'email',
    'contact',
    'speaker',
    'conference',
    'github',
    'linkedin',
  ];

  const queries = searchTerms.map((term) => `${fullName} ${companyName} ${term}`.trim());
  return Array.from(new Set(queries));
}

module.exports = {
  generateQueries,
};
