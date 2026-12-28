import { useState, type ChangeEvent, type FormEvent } from "react";
import { upperCase } from "../../utils/utilityFunctions";
import { MdClear } from "react-icons/md";
import { FaLocationArrow } from "react-icons/fa";
import { FaArrowRight } from "react-icons/fa";
import type { entryDetailsType } from "./newEntry.types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios";
import { ENTRY_API } from "../../url/url";
import toast from "react-hot-toast";
import {
  CAPTURE_LOCATION_AND_WEATHER,
  LATITUDE,
  LONGITUDE,
  NEW_ENTRY,
  SAVE_ENTRY,
} from "../../constants/constantVariables";
import { useNavigate } from "react-router-dom";

const NewEntry = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [entryDetails, setEntryDetails] = useState<entryDetailsType>({
    content: "",
    mood: 0,
    lng: 0,
    lat: 0,
  });

  const [locationLoading, setLocationLoading] = useState(false);
  const [isLocationCaptured, setIsLocationCaptured] = useState(false);
  const [locationType, setLocationType] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [locationError, setLocationError] = useState("");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setEntryDetails((prev) => ({
      ...prev,
      [name]: name === "mood" ? Number(value) : value,
    }));
  };

  const handleLocation = () => {
    setLocationLoading(true);
    setIsLocationCaptured(false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setEntryDetails((prev) => ({
          ...prev,
          lng: position.coords.longitude,
          lat: position.coords.latitude,
        }));

        setLocationLoading(false);
        setIsLocationCaptured(true);
      },
      (error) => {
        setLocationLoading(false);
        setIsLocationCaptured(false);
        setLocationError(error.code === 1 ? "Location permission denied. Enable GPS access and try again." : "Could not capture your location.");
        toast.error("Failed to get your location");
      },
    );
  };

  const createEntry = async (entryData: entryDetailsType) => {
    const response = await api.post(ENTRY_API, entryData);
    return response.data;
  };

  const entryMutation = useMutation({
    mutationFn: createEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["userEntries"] });
      toast.success("Entry Added Successfully");
      navigate("/entries");
    },
    onError: () => {
      toast.error("Failed to Add Entry");
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (entryDetails.content.trim().length < 1) {
      toast.error("Write something before saving");
      return;
    }
    if (entryDetails.mood < 1 || entryDetails.mood > 5) {
      toast.error("Choose a mood from 1 to 5");
      return;
    }
    if (!isLocationCaptured) {
      toast.error("Capture your location before saving");
      return;
    }
    entryMutation.mutate({ ...entryDetails, locationType, tags });
  };

  return (
    <div className="min-h-screen w-full bg-[#020617]">
      <div className="flex w-full items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl overflow-hidden rounded-xl bg-yellow-50 shadow-2xl">
          <div className="flex items-center justify-between bg-[#020617] p-4 sm:p-6">
            <h1 className="text-2xl text-yellow-50 sm:text-3xl">{NEW_ENTRY}</h1>
            <MdClear
              className="cursor-pointer text-yellow-50"
              size={28}
              onClick={() => navigate("/entries")}
            />
          </div>

          <form
            className="flex flex-col gap-5 p-4 sm:p-8"
            onSubmit={handleSubmit}
          >
            <textarea
              className="min-h-[180px] rounded-md border border-gray-300 bg-white p-4 text-base font-medium text-slate-800 outline-none transition focus:border-gray-500 sm:text-xl"
              name="content"
              value={entryDetails.content}
              rows={8}
              placeholder="what's on your mind, right now, right here ?"
              onChange={handleChange}
            />
            {entryDetails.content.length > 0 && entryDetails.content.trim().length < 1 && (
              <p className="text-sm text-red-600">Content cannot be only spaces.</p>
            )}

            <hr />

            <p className="text-lg font-bold text-gray-600 sm:text-xl">
              {upperCase("Mood")} - {entryDetails.mood}/5
            </p>
            <input
              type="range"
              name="mood"
              value={entryDetails.mood}
              min={1}
              max={5}
              step={1}
              onChange={handleChange}
              className="w-full accent-yellow-600"
            />

            <button
              type="button"
              className="border-4 border-dashed border-gray-300 bg-white p-4 text-sm font-semibold tracking-wider text-slate-700 transition hover:border-yellow-500 sm:text-xl"
              onClick={handleLocation}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="h-5 w-5 animate-spin rounded-full border-4 border-gray-300 border-t-black" />
                  <span>Fetching Location...</span>
                </div>
              ) : isLocationCaptured ? (
                <div className="flex flex-col gap-1 text-left text-sm sm:text-base">
                  <h1 className="font-bold">Location Captured Successfully</h1>
                  <p>
                    {LONGITUDE}: {entryDetails.lng}
                  </p>
                  <p>
                    {LATITUDE}: {entryDetails.lat}
                  </p>
                </div>
              ) : (
                <div className="relative flex items-center justify-center gap-2">
                  <FaLocationArrow className="text-sm sm:text-base" />
                  <span>{CAPTURE_LOCATION_AND_WEATHER}</span>
                </div>
              )}
            </button>
            {locationError && <p className="text-sm text-red-600" role="alert">{locationError}</p>}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-slate-700">
                Location type
                <select value={locationType} onChange={(event) => setLocationType(event.target.value)} className="mt-2 w-full rounded-md border border-gray-300 bg-white p-3">
                  <option value="">Untagged</option>
                  <option value="Home">Home</option>
                  <option value="Travel">Travel</option>
                  <option value="Outdoors">Outdoors</option>
                </select>
              </label>
              <div>
                <label htmlFor="entry-tags" className="text-sm font-bold text-slate-700">Tags</label>
                <div className="mt-2 flex gap-2">
                  <input id="entry-tags" value={tagInput} onChange={(event)=>setTagInput(event.target.value)} className="min-w-0 flex-1 rounded-md border border-gray-300 p-3" placeholder="beach" />
                  <button type="button" onClick={() => { const tag=tagInput.trim().toLowerCase(); if(tag && !tags.includes(tag)) setTags([...tags,tag]); setTagInput(""); }} className="rounded-md bg-slate-800 px-3 text-white">Add</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">{tags.map((tag)=><button type="button" key={tag} onClick={()=>setTags(tags.filter((item)=>item!==tag))} className="rounded-full bg-yellow-200 px-3 py-1 text-xs">{tag} ×</button>)}</div>
              </div>
            </div>

            <button
              type="submit"
              className="rounded-md bg-black p-4 text-sm font-bold tracking-wider text-yellow-50 transition hover:bg-slate-800 sm:text-xl"
              disabled={entryMutation.isPending || !isLocationCaptured || entryDetails.content.trim().length < 1 || entryDetails.mood < 1}
            >
              <span className="flex items-center justify-center gap-2">
                <FaArrowRight className="text-sm sm:text-base" />
                {entryMutation.isPending ? "Saving..." : SAVE_ENTRY}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewEntry;
