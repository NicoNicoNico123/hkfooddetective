import { promises as fs } from 'fs';
import path from 'path';

const CACHE_DIR = './cache';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Ensure cache directory exists (async)
let cacheDirInitialized = false;
async function ensureCacheDir() {
  if (!cacheDirInitialized) {
    try {
      await fs.mkdir(CACHE_DIR, { recursive: true });
      cacheDirInitialized = true;
    } catch (error) {
      console.error('❌ Failed to create cache directory:', error.message);
    }
  }
}

// Security: Validate and sanitize cache file path to prevent path traversal
function getCacheFilePath(lat, lng, radius) {
  // Validate inputs are numbers
  const safeLat = Math.round(parseFloat(lat) * 1000);
  const safeLng = Math.round(parseFloat(lng) * 1000);
  const safeRadius = parseInt(radius);

  // Validate numeric values
  if (isNaN(safeLat) || isNaN(safeLng) || isNaN(safeRadius)) {
    throw new Error('Invalid parameters for cache file path');
  }

  // Sanitize the key to prevent path traversal - only allow alphanumeric and underscore
  const key = `restaurants_${safeLat}_${safeLng}_${safeRadius}`
    .replace(/[^a-zA-Z0-9_-]/g, '_');

  const filePath = path.join(CACHE_DIR, `${key}.json`);

  // Verify the file path is within the cache directory (prevent path traversal)
  const realPath = path.resolve(filePath);
  const cacheDirReal = path.resolve(CACHE_DIR);

  if (!realPath.startsWith(cacheDirReal)) {
    throw new Error('Invalid cache path: potential path traversal attack');
  }

  return filePath;
}

export async function saveToCache(lat, lng, radius, data) {
  await ensureCacheDir();

  const filePath = getCacheFilePath(lat, lng, radius);
  const cacheData = {
    data,
    timestamp: Date.now(),
    location: { lat, lng },
    radius
  };

  try {
    await fs.writeFile(filePath, JSON.stringify(cacheData, null, 2));
    const stats = await fs.stat(filePath);
    console.log('💾 Saved to server cache:', filePath);
    console.log(`📁 Cache file size: ${(stats.size / 1024).toFixed(1)}KB`);
    console.log(`📊 Cached ${data.length} restaurants`);
  } catch (error) {
    console.error('❌ Cache save error:', error.message);
  }
}

export async function loadFromCache(lat, lng, radius) {
  await ensureCacheDir();

  const filePath = getCacheFilePath(lat, lng, radius);

  try {
    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      console.log('🚫 No cache file found:', filePath);
      return null;
    }

    const fileContent = await fs.readFile(filePath, 'utf8');
    const { data, timestamp } = JSON.parse(fileContent);
    const age = Date.now() - timestamp;

    if (age > CACHE_EXPIRY) {
      await deleteCacheFile(filePath);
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
    return null;
  }
}

// Helper function to safely delete cache files
async function deleteCacheFile(filePath) {
  try {
    // Verify file is in cache directory before deletion
    const realPath = path.resolve(filePath);
    const cacheDirReal = path.resolve(CACHE_DIR);

    if (!realPath.startsWith(cacheDirReal)) {
      throw new Error('Invalid cache path: potential path traversal attack');
    }

    await fs.unlink(realPath);
  } catch (error) {
    console.error('❌ Failed to delete cache file:', error.message);
  }
}

// Clear all cache files (useful for maintenance)
export async function clearAllCache() {
  await ensureCacheDir();

  try {
    const files = await fs.readdir(CACHE_DIR);
    const jsonFiles = files.filter(f => f.endsWith('.json'));

    for (const file of jsonFiles) {
      const filePath = path.join(CACHE_DIR, file);
      await deleteCacheFile(filePath);
    }

    console.log(`🗑️ Cleared ${jsonFiles.length} cache files`);
  } catch (error) {
    console.error('❌ Failed to clear cache:', error.message);
  }
}