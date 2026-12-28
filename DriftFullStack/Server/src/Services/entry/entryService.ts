import Entry from "../../Models/EntrySchema/Entry.js";
import { istHour, sessionRange } from "../../Utils/sessionRange.utils.js";
import type { Types } from "mongoose";

export interface WeatherProvider {
  (lat: number, lng: number): Promise<any>;
}

export interface GeocodingProvider {
  (lat: number, lng: number): Promise<any>;
}

export const createEntryRecord = async (
  userId: Types.ObjectId,
  input: { content: string; mood: number; lat: number; lng: number; locationType?: "Home" | "Travel" | "Outdoors"; tags?: string[] },
  weatherProvider: WeatherProvider,
  geocodingProvider: GeocodingProvider,
) => {
  const [weatherResult, geocodingResult] = await Promise.allSettled([
    weatherProvider(input.lat, input.lng),
    geocodingProvider(input.lat, input.lng),
  ]);

  const weather = weatherResult.status === "fulfilled" ? weatherResult.value : null;
  const geo = geocodingResult.status === "fulfilled" ? geocodingResult.value : null;
  const address = geo?.address ?? {};
  const place = address.county ?? address.city ?? address.town ?? address.village ?? "";
  const state = address.state ?? "";
  const placeName = place || state
    ? [place, state].filter(Boolean).join(", ")
    : `${input.lat.toFixed(4)}, ${input.lng.toFixed(4)}`;

  return Entry.create({
    userId,
    content: input.content,
    mood: input.mood,
    location: { coordinates: [input.lng, input.lat] },
    placeName,
    ...(weather ? { weather: {
      tempC: weather.main?.temp,
      condition: weather.weather?.[0]?.main ?? "",
      icon: weather.weather?.[0]?.icon ?? "",
    } } : {}),
    timeOfDay: sessionRange(istHour()),
    ...(input.locationType ? { locationType: input.locationType } : {}),
    tags: [...new Set((input.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean))],
  });
};
