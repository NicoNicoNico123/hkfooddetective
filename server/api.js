import express from 'express';
import cors from 'cors';
import { saveToCache, loadFromCache } from './cache.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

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
  
  if (!lat || !lng) {
    console.error('❌ Missing lat/lng parameters');
    return res.status(400).json({ error: 'Missing lat/lng parameters' });
  }
  
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  const searchRadius = parseInt(radius);
  
  console.log(`\n🍽️ Restaurant request: ${latitude}, ${longitude} (${searchRadius}m)`);
  console.log(`📅 ${new Date().toLocaleString()}`);
  
  try {
    // Check cache first
    const cached = loadFromCache(latitude, longitude, searchRadius);
    if (cached) {
      console.log('🚀 Serving from cache - FAST!');
      console.log(`📊 Cached restaurants: ${cached.length}`);
      return res.json({ restaurants: cached, cached: true });
    }
    
    // Fetch from API
    console.log('🌐 Fetching from Overpass API...');
    const startTime = Date.now();
    
    const data = await fetchOverpassData(latitude, longitude, searchRadius);
    const responseTime = Date.now() - startTime;
    
    console.log(`⏱️ Overpass API response time: ${responseTime}ms`);
    console.log(`📦 Raw elements received: ${data.elements?.length || 0}`);
    
    const restaurants = parseRestaurantData(data, { lat: latitude, lng: longitude });
    
    // Save to cache
    saveToCache(latitude, longitude, searchRadius, restaurants);
    
    console.log(`✅ Found ${restaurants.length} restaurants`);
    console.log(`🏪 Sample: ${restaurants[0]?.name || 'None'}`);
    
    res.json({ restaurants, cached: false });
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    console.error('🔍 Error details:', error.stack);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});