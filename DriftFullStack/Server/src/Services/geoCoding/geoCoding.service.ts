import axios from "axios";
import type { geoCodingType } from "./geoCoding.types.js";
import { LRUCache } from "../../Utils/LRUCache.js";
import { TokenBucket } from "../../Utils/TokenBucket.js";

const cache = new LRUCache<string, geoCodingType>(200);
const bucket = new TokenBucket(1, 1);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const retry = async <T>(operation: () => Promise<T>, attempts = 3) => {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
    }
  }
  throw lastError;
};

const geoCoding = async (lat: number, lng: number) => {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = cache.get(key);
  if (cached) {
    console.info("Geocoding cache hit", key);
    return cached;
  }
  console.info("Geocoding cache miss", key);
  while (!bucket.tryConsume()) await wait(250);
  const GEO_CODING_API = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
  try {
    const response = await retry(() => axios.get<geoCodingType>(GEO_CODING_API, {
      timeout: 8000,
      headers: { "User-Agent": "DriftApp/1.0(allwinselva7@gmail.com)" },
    }));

    const geoCodingData = response.data;
    if (!geoCodingData) {
      throw new Error("Geo Coding Data not Available");
    }
    cache.set(key, geoCodingData);
    return geoCodingData;
  } catch (err) {
    throw new Error("Failed to get Geo Coding Data ");
  }
};

export default geoCoding;
