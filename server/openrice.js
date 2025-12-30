// openrice-api.js
import express from 'express';
import axios from 'axios';
import * as cheerio from 'cheerio';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();
const PORT = process.env.PORT || 3002;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security middleware - Rate limiting (more strict for OpenRice scraping)
const openriceLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // limit each IP to 50 requests per hour (to be respectful to OpenRice)
  message: 'Too many requests to OpenRice API, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// CORS configuration - restrict to allowed origins only
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173'
];

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  if (NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(express.json({ limit: '1mb' }));

// Apply rate limiting to OpenRice endpoint
app.use('/api/openrice', openriceLimiter);

// Single endpoint for OpenRice data
app.get('/api/openrice', async (req, res) => {
  try {
    const { district, lat, lng } = req.query;

    // Validate required parameters
    if (!district || !lat || !lng) {
      return res.status(400).json({
        error: 'Missing required parameters: district, lat, lng'
      });
    }

    // Parse and validate coordinates
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Validate numeric values
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    // Validate coordinate ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Coordinates out of valid range' });
    }

    // Sanitize district parameter to prevent injection attacks
    const sanitizedDistrict = district.replace(/[<>\"']/g, '').trim();
    if (sanitizedDistrict.length === 0 || sanitizedDistrict.length > 100) {
      return res.status(400).json({ error: 'Invalid district parameter' });
    }

    const userLocation = { lat: latitude, lng: longitude };

    const isDevelopment = NODE_ENV === 'development';
    if (isDevelopment) {
      console.log(`Fetching OpenRice data for district: ${sanitizedDistrict}`);
    }

    // Fetch data from OpenRice - use whatwhere parameter
    const url = `https://www.openrice.com/en/hongkong/restaurants?whatwhere=${encodeURIComponent(sanitizedDistrict)}&tabIndex=0`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'HK-Food-Detective/1.0 (contact: admin@hkfooddetective.com)'  // Proper bot identification
      },
      timeout: 10000,
      validateStatus: (status) => status < 500  // Don't throw on 4xx
    });

    // Handle rate limiting from OpenRice
    if (response.status === 429) {
      return res.status(429).json({
        error: 'Too many requests to OpenRice, please try again later'
      });
    }

    if (response.status !== 200) {
      throw new Error(`OpenRice returned status ${response.status}`);
    }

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
        let location = { lat: latitude, lng: longitude };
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
        const new_lat = userLocation.lat + (row * offset * (Math.random() > 0.5 ? 1 : -1));
        const new_lng = userLocation.lng + (col * offset * (Math.random() > 0.5 ? 1 : -1));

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
          latitude: new_lat,
          longitude: new_lng
        });
      } catch (err) {
        if (isDevelopment) {
          console.error('Error parsing restaurant:', err);
        }
      }
    });

    if (isDevelopment) {
      console.log(`Found ${restaurants.length} restaurants for district: ${sanitizedDistrict}`);
    }

    res.json({ restaurants });
  } catch (error) {
    console.error('Error fetching OpenRice data:', error.message);
    if (isDevelopment) {
      console.error('Error details:', error.stack);
    }
    // Send generic error to client in production
    res.status(500).json({
      error: 'An error occurred while fetching OpenRice data',
      code: 'OPENRICE_FETCH_ERROR'
    });
  }
});

app.listen(PORT, () => {
  console.log(`OpenRice API server running on port ${PORT}`);
});