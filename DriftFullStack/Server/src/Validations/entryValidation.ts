import { z } from "zod";

export const createEntryValidation = z.object({
  content: z.string().trim().min(1, "Content is required"),

  mood: z.coerce.number().int().min(1).max(5),

  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  locationType: z.enum(["Home", "Travel", "Outdoors"]).optional(),
  tags: z.array(z.string().trim().max(30)).max(10).optional(),
});

export const updateEntryValidation = z.object({
  content: z.string().trim().min(1, "Content is required").optional(),
  mood: z.coerce.number().int().min(1).max(5).optional(),
  locationType: z.enum(["Home", "Travel", "Outdoors"]).optional(),
  tags: z.array(z.string().trim().max(30)).max(10).optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");
