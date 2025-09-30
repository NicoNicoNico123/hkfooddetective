// openrice-api.js
import express from 'express';
import axios from 'axios';
import * as cheerio from 'cheerio';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for all origins
app.use(cors());

// Single endpoint for OpenRice data
app.get('/api/openrice', async (req, res) => {
  try {
    const { district, lat, lng } = req.query;
    
    if (!district || !lat || !lng) {
      return res.status(400).json({ 
        error: 'Missing required parameters: district, lat, lng' 
      });
    }
    
    const location = { lat: parseFloat(lat), lng: parseFloat(lng) };
    
    // Fetch data from OpenRice - use whatwhere parameter as it seems to work better
    const url = `https://www.openrice.com/en/hongkong/restaurants?whatwhere=${encodeURIComponent(district)}&tabIndex=0`;
    
    console.log(`Fetching from URL: ${url}`);
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36'
      }
    });
    
    // Parse HTML
    const $ = cheerio.load(response.data);
    const restaurants = [];
    
    // Using the new selector for restaurant items - target the section containing poi-list-cell
    $('section.poi-list-cell-desktop-main-section').each((index, element) => {
      try {
        // Extract restaurant name
        const nameElement = $(element).find('.poi-name');
        const name = nameElement.text().trim();
        
        // Extract address - it's directly in a div under the section
        const addressDiv = $(element).find('.poi-list-cell-desktop-right-top-info-section div').eq(1);
        const address = addressDiv.text().trim();
        
        // Extract location and cuisine info from the line info section
        const lineInfoElements = $(element).find('.poi-list-cell-line-info .poi-list-cell-line-info-link span:not(.location-icon)');
        let location = '';
        let cuisine = 'Various';
        let price = '$$$';
        
        lineInfoElements.each((i, el) => {
          const text = $(el).text().trim();
          if (i === 0) location = text;
          if (i === 1) cuisine = text;
          if (i === 2) price = text;
        });
        
        // Extract rating - OpenRice uses smile/cry ratings
        const smileScore = $(element).find('.smile .text').text().trim();
        const cryScore = $(element).find('.cry .text').text().trim();
        
        // Calculate a 5-star rating equivalent based on smile/cry ratio
        let rating = 3; // Default neutral rating
        if (smileScore && cryScore) {
          const smileCount = parseInt(smileScore) || 0;
          const cryCount = parseInt(cryScore) || 0;
          const totalVotes = smileCount + cryCount;
          
          if (totalVotes > 0) {
            // Calculate percentage of positive votes and convert to 5-star scale
            rating = Math.round((smileCount / totalVotes) * 5 * 10) / 10;
          }
        }
        
        // Extract image - first try to get the main image
        let image = '';
        const mainImg = $(element).find('.first-photo img').attr('src');
        if (mainImg) image = mainImg;
        
        // If no main image, try to get one from the carousel
        if (!image) {
          const carouselImg = $(element).find('.rms-photo').first().attr('src');
          if (carouselImg) image = carouselImg;
        }
        
        // Extract restaurant link - the overlay link contains the URL
        let link = '';
        const linkElement = $(element).find('.poi-list-cell-desktop-right-link-overlay');
        if (linkElement.length) {
          const href = linkElement.attr('href');
          if (href) link = 'https://www.openrice.com' + href;
        }
        
        // Create estimated coordinates
        const offset = 0.001;
        const row = Math.floor(index / 3);
        const col = index % 3;
        const lat = location.lat + (row * offset * (Math.random() > 0.5 ? 1 : -1));
        const lng = location.lng + (col * offset * (Math.random() > 0.5 ? 1 : -1));
        
        restaurants.push({
          id: index + 1,
          name: name || `Restaurant ${index + 1}`,
          cuisine: cuisine || 'Various',
          rating: rating,
          price: price || '$$$',
          address: address || 'Address not available',
          image: image,
          link: link,
          district: location,
          latitude: lat,
          longitude: lng
        });
      } catch (err) {
        console.error('Error parsing restaurant:', err);
      }
    });
    
    console.log(`Found ${restaurants.length} restaurants for district: ${district}`);
    res.json({ restaurants });
  } catch (error) {
    console.error('Error fetching OpenRice data:', error);
    res.status(500).json({ error: 'Failed to fetch OpenRice data', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`OpenRice API server running on port ${PORT}`);
});