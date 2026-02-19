const HmScraper = require('./HmScraper');
const MyntraScraper = require('./MyntraScraper');
// const AmazonScraper = require('./AmazonScraper');

class ScraperFactory {
    static getScraper(url) {
        if (!url) {
            throw new Error('URL is required');
        }

        if (url.includes('hm.com')) {
            return new HmScraper(url);
        } else if (url.includes('myntra.com')) {
            return new MyntraScraper(url);
        } else if (url.includes('amazon.')) {
            // Amazon is tricky without stronger tools, keeping placeholder or generic
            // return new AmazonScraper(url);
            throw new Error('Amazon scraping not yet supported fully via current strategy');
        }

        throw new Error('Platform not supported');
    }

    static detectPlatform(url) {
        if (url.includes('hm.com')) return 'hm';
        if (url.includes('myntra.com')) return 'myntra';
        if (url.includes('amazon.')) return 'amazon';
        return 'unknown';
    }
}

module.exports = ScraperFactory;
