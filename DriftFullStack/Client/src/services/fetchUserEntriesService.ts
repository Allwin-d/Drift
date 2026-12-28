import api from "../api/axios";
import type { userEntriesType } from "../pages/Entries/entries.types";
import { ENTRY_API } from "../url/url";

export type fetchUserEntriesProps = {
  page?: number;
  limit?: number;
  mood?: number | null;
  from?: string;
  to?: string;
  tag?: string;
};

export const fetchUserEntries = async ({
  page,
  limit,
  mood,
  from,
  to,
  tag,
}: fetchUserEntriesProps) => {
  const result = await api.get<userEntriesType>(ENTRY_API, {
    params: {
      page,
      limit,
      ...(mood ? { mood } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      ...(tag ? { tag } : {}),
    },
  });
  return result.data;
};
