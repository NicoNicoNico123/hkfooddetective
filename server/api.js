import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { saveToCache, loadFromCache } from './cache.js';

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security middleware - Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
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

// Apply rate limiting to API routes
app.use('/api/', limiter);

app.use(express.json({ limit: '1mb' }));

// Add test route for debugging
app.get('/api/test', (req, res) => {
  res.json({ message: 'API server is working!', timestamp: new Date().toISOString() });
});

async function fetchOverpassData(lat, lng, radius) {
  const radiusInDegrees = radius / 111000;
  const bbox = {
    south: lat - radiusInDegrees,
    west: lng - radiusInDegrees,
    north: lat + radiusInDegrees,
    east: lng + radiusInDegrees
  };
  
  const overpassQuery = `
    [out:json][timeout:25];
    (
      node["amenity"~"^(restaurant|fast_food|cafe|bar|pub|food_court|ice_cream)$"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      way["amenity"~"^(restaurant|fast_food|cafe|bar|pub|food_court|ice_cream)$"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      relation["amenity"~"^(restaurant|fast_food|cafe|bar|pub|food_court|ice_cream)$"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
    );
    out center meta;
  `;
  
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'HK-Food-Detective/1.0'
    },
    body: 'data=' + encodeURIComponent(overpassQuery)
  });
  
  if (!response.ok) {
    throw new Error(`Overpass API failed: ${response.status}`);
  }
  
  return await response.json();
}

function parseRestaurantData(data, location) {
  const amenityMap = {
    'restaurant': 'cantonese',
    'fast_food': 'fastfood',
    'cafe': 'cafe',
    'bar': 'western',
    'pub': 'western',
    'food_court': 'fastfood',
    'ice_cream': 'cafe'
  };
  
  return data.elements.map((element, index) => {
    const tags = element.tags || {};
    
    let lat, lng;
    if (element.lat && element.lon) {
      lat = element.lat;
      lng = element.lon;
    } else if (element.center) {
      lat = element.center.lat;
      lng = element.center.lon;
    } else {
      lat = location.lat + (Math.random() - 0.5) * 0.01;
      lng = location.lng + (Math.random() - 0.5) * 0.01;
    }
    
    return {
      id: element.id || index + 1,
      name: tags.name || tags['name:en'] || tags['name:zh'] || tags.brand || `Food Place ${index + 1}`,
      type: amenityMap[tags.amenity] || 'any',
      rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
      price: Math.floor(Math.random() * 3) + 1,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      address: [tags['addr:housenumber'], tags['addr:street'], tags['addr:district']].filter(Boolean).join(', ') || 'Hong Kong'
    };
  });
}

app.get('/api/restaurants', async (req, res) => {
  const { lat, lng, radius = 2000 } = req.query;

  // Validate existence
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Missing lat/lng parameters' });
  }

  // Parse and validate types
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  const searchRadius = parseInt(radius);

  // Validate numeric values
  if (isNaN(latitude) || isNaN(longitude) || isNaN(searchRadius)) {
    return res.status(400).json({ error: 'Invalid numeric parameters' });
  }

  // Validate coordinate ranges
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: 'Coordinates out of valid range' });
  }

  // Validate radius (100m to 10km to prevent abuse)
  if (searchRadius < 100 || searchRadius > 10000) {
    return res.status(400).json({ error: 'Radius must be between 100m and 10km' });
  }

  const isDevelopment = NODE_ENV === 'development';
  if (isDevelopment) {
    console.log(`\n🍽️ Restaurant request: ${latitude}, ${longitude} (${searchRadius}m)`);
    console.log(`📅 ${new Date().toLocaleString()}`);
  }

  try {
    // Check cache first
    const cached = await loadFromCache(latitude, longitude, searchRadius);
    if (cached) {
      if (isDevelopment) {
        console.log('🚀 Serving from cache - FAST!');
        console.log(`📊 Cached restaurants: ${cached.length}`);
      }
      return res.json({ restaurants: cached, cached: true });
    }

    // Fetch from API
    if (isDevelopment) {
      console.log('🌐 Fetching from Overpass API...');
    }
    const startTime = Date.now();

    const data = await fetchOverpassData(latitude, longitude, searchRadius);
    const responseTime = Date.now() - startTime;

    if (isDevelopment) {
      console.log(`⏱️ Overpass API response time: ${responseTime}ms`);
      console.log(`📦 Raw elements received: ${data.elements?.length || 0}`);
    }

    const restaurants = parseRestaurantData(data, { lat: latitude, lng: longitude });

    // Save to cache
    await saveToCache(latitude, longitude, searchRadius, restaurants);

    if (isDevelopment) {
      console.log(`✅ Found ${restaurants.length} restaurants`);
      console.log(`🏪 Sample: ${restaurants[0]?.name || 'None'}`);
    }

    res.json({ restaurants, cached: false });

  } catch (error) {
    console.error('❌ API Error:', error.message);
    if (isDevelopment) {
      console.error('🔍 Error details:', error.stack);
    }
    // Send generic error to client in production
    res.status(500).json({
      error: 'An error occurred while fetching restaurant data',
      code: 'INTERNAL_ERROR'
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});