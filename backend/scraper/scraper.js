const axios = require('axios');
const cheerio = require('cheerio');
const Story = require('../models/Story');

const HN_BASE_URL = 'https://news.ycombinator.com';

async function scrapeTopStories() {
  try {
    let data;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await axios.get(HN_BASE_URL, { timeout: 20000 });
        data = res.data;
        break;
      } catch (err) {
        if (attempt === 3) throw err;
        console.log(`Retrying scrape (attempt ${attempt + 1}/3)...`);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    const $ = cheerio.load(data);

    const stories = [];

    $('.athing').each((i, element) => {
      if (i >= 10) return false;

      const titleElement = $(element).find('.titleline > a');
      const title = titleElement.text().trim();
      const url = titleElement.attr('href');
      const idAttr = $(element).attr('id');
      const hackerNewsId = idAttr ? parseInt(idAttr, 10) : NaN;

      if (!hackerNewsId || isNaN(hackerNewsId)) return;

      const subtextRow = $(element).next();
      const pointsText = subtextRow.find('.score').text().trim();
      const points = pointsText ? parseInt(pointsText.replace(' points', '').replace(' point', ''), 10) : 0;
      const author = subtextRow.find('.hnuser').text().trim();
      const postedAt = subtextRow.find('.age').attr('title') || '';

      const fullUrl = url && url.startsWith('item?') ? `${HN_BASE_URL}/${url}` : (url || '');

      stories.push({
        title,
        url: fullUrl,
        points,
        author,
        postedAt,
        hackerNewsId,
      });
    });

    for (const story of stories) {
      await Story.findOneAndUpdate(
        { hackerNewsId: story.hackerNewsId },
        { $set: story },
        { upsert: true, new: true }
      );
    }

    console.log(`Scraped and saved ${stories.length} stories`);
    return stories;
  } catch (error) {
    console.error('Scraping error:', error.message);
    throw error;
  }
}

module.exports = scrapeTopStories;
