"use client";

import { useEffect, useState } from "react";
import type { Track, TrackListItem, TrackMeta } from "@/types/track";

export const PLAYBACK_VOLUME = 0.5;

export const TRACK_LIST: TrackListItem[] = [
  { title: "Qaatil", artist: "Hasan S. Iqbal", audioUrl: "/audio/qaatil.m4a", duration: 148 },
  { title: "Zulfein", artist: "Mehul Mahesh, Dj AYnik", audioUrl: "/audio/zulfein.m4a", duration: 199 },
  { title: "Dekho Na", artist: "Saksham, Smriti Thakur", audioUrl: "/audio/dekho-na.m4a", duration: 241 },
  { title: "Bairi Piya", artist: "Shreya Ghoshal", audioUrl: "/audio/bairi-piya.m4a", duration: 236 },
  { title: "Nai Rehna", artist: "Apoorv Nair & Abhishek Thapa", audioUrl: "/audio/nai-rehna.m4a", duration: 235 },
];

const ARTIST_IMAGES: Record<string, string> = {
  Qaatil: "/artists/hasan-s-iqbal.png",
};

async function fetchTrackMeta(title: string, artist: string): Promise<TrackMeta | null> {
  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(`${title} ${artist}`)}&entity=song&limit=1`,
    );
    const json = await response.json();
    if (!Array.isArray(json.results) || json.results.length === 0) return null;
    const result = json.results[0];
    return {
      src: result.artworkUrl100 || "",
      previewUrl: result.previewUrl || undefined,
      duration: Math.max(1, Math.round((result.trackTimeMillis ?? 0) / 1000)),
      album: result.collectionName || undefined,
      albumUrl: result.collectionViewUrl || undefined,
      artistUrl: result.artistViewUrl || undefined,
      artistImage: ARTIST_IMAGES[title],
      trackUrl: result.trackViewUrl || undefined,
    };
  } catch {
    return null;
  }
}

let trackCatalogRequest: Promise<Track[]> | null = null;

export function fetchTrackCatalog(): Promise<Track[]> {
  if (!trackCatalogRequest) {
    trackCatalogRequest = Promise.all(
      TRACK_LIST.map(async (track) => {
        const meta = await fetchTrackMeta(track.title, track.artist);
        return meta
          ? { ...meta, ...track }
          : { src: "", artistImage: ARTIST_IMAGES[track.title], ...track };
      }),
    );
  }
  return trackCatalogRequest;
}

export function useTrackCatalog() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTrackCatalog()
      .then((loaded) => {
        if (!cancelled && loaded.length > 0) setTracks(loaded);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingTracks(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { tracks, isLoadingTracks };
}
