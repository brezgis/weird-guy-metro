// Where the tests find the page and puppeteer-core. PUPPETEER_FROM is the package.json of a project that has puppeteer-core installed.
exports.URL_ = process.env.METRO_URL || 'http://localhost:9030/';
exports.puppeteer = process.env.PUPPETEER_FROM ? require('module').createRequire(process.env.PUPPETEER_FROM)('puppeteer-core') : require('puppeteer-core');
