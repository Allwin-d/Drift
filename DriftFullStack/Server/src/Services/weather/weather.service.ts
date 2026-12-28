import axios from "axios";
import type { getWeatherType } from "./weather.types.js";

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

const getWeather = async (lat: number, lng: number) => {
  const OPENWEATHER_API_KEY =
    process.env.OPENWEATHER_API_KEY ?? process.env.OPEANWEATHER_API_KEY;
  const WEATHER_DATA_API = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${OPENWEATHER_API_KEY}&units=metric`;
  try {
    const response = await retry(() => axios.get<getWeatherType>(WEATHER_DATA_API, { timeout: 8000 }));
    const weather = response.data;
    if (!weather) {
      throw new Error("Weather data not availabe");
    }
    return weather;
  } catch (err) {
    throw new Error("Failed to fetch Weather Data ");
  }
};

export default getWeather;
