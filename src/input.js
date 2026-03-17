function getInputFromArgs(argv = process.argv.slice(2)) {
  const positional = [];
  let headless = false;

  for (const arg of argv) {
    if (arg === '--headless') {
      headless = true;
      continue;
    }

    if (arg === '--headful') {
      headless = false;
      continue;
    }

    if (arg.startsWith('--headless=')) {
      const value = arg.split('=')[1]?.trim().toLowerCase();
      if (value === 'true') {
        headless = true;
      } else if (value === 'false') {
        headless = false;
      } else {
        throw new Error('Invalid --headless value. Use true or false.');
      }
      continue;
    }

    positional.push(arg);
  }

  const [fullName, companyName] = positional;

  if (!fullName || !companyName) {
    throw new Error('Usage: node src/main.js "Full Name" "Company Name" [--headless|--headful|--headless=true|--headless=false]');
  }

  return {
    fullName: fullName.trim(),
    companyName: companyName.trim(),
    headless,
  };
}

module.exports = {
  getInputFromArgs,
};
