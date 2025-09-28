import fs from 'fs';
import path from 'path';

const CACHE_DIR = './cache';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function getCacheFilePath(lat, lng, radius) {
  const key = `restaurants_${Math.round(lat * 1000)}_${Math.round(lng * 1000)}_${radius}`;
  return path.join(CACHE_DIR, `${key}.json`);
}

export function saveToCache(lat, lng, radius, data) {
  const filePath = getCacheFilePath(lat, lng, radius);
  const cacheData = {
    data,
    timestamp: Date.now(),
    location: { lat, lng },
    radius
  };
  
  try {
    fs.writeFileSync(filePath, JSON.stringify(cacheData, null, 2));
    console.log('💾 Saved to server cache:', filePath);
    console.log(`📁 Cache file size: ${(fs.statSync(filePath).size / 1024).toFixed(1)}KB`);
    console.log(`📊 Cached ${data.length} restaurants`);
  } catch (error) {
    console.error('❌ Cache save error:', error.message);
    console.error('🔍 Save error details:', error.stack);
  }
}

export function loadFromCache(lat, lng, radius) {
  const filePath = getCacheFilePath(lat, lng, radius);
  
  try {
    if (!fs.existsSync(filePath)) {
      console.log('🚫 No cache file found:', filePath);
      return null;
    }
    
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, timestamp } = JSON.parse(fileContent);
    const age = Date.now() - timestamp;
    
    if (age > CACHE_EXPIRY) {
      fs.unlinkSync(filePath);
      console.log('🗑️ Cache expired, removed:', filePath);
      console.log(`⏰ Cache was ${Math.round(age / 1000 / 60 / 60)}h old`);
      return null;
    }
    
    console.log('📂 Loaded from server cache:', filePath);
    console.log(`⏱️ Cache age: ${Math.round(age / 1000 / 60)}min old`);
    console.log(`📊 Cached restaurants: ${data.length}`);
    return data;
  } catch (error) {
    console.error('❌ Cache load error:', error.message);
    console.error('🔍 Load error details:', error.stack);
    return null;
  }
}