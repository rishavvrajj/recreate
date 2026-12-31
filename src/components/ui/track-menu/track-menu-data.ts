import type { LucideIcon } from "lucide-react";
import {
  ListMinus,
  ListMusic,
  ListPlus,
  Play,
  Send,
  SquarePen,
} from "lucide-react";

export type MenuItem = {
  id: "play" | "queue" | "playlist" | "remove" | "post" | "share" | "album" | "artist";
  label: string;
  icon?: LucideIcon;
  thumb?: "album" | "artist";
  hasSubmenu?: boolean;
  dividerAfter?: boolean;
};

export type Playlist = {
  id: string;
  name: string;
  trackIndexes: number[];
  fallbackArt: string;
  flower?: boolean;
};

export const MENU_ITEMS: MenuItem[] = [
  { id: "play", label: "Play", icon: Play, dividerAfter: true },
  { id: "queue", label: "Add to Queue", icon: ListPlus },
  { id: "playlist", label: "Add to Playlist", icon: ListMusic, hasSubmenu: true },
  { id: "remove", label: "Remove from Playlist", icon: ListMinus, dividerAfter: true },
  { id: "post", label: "Post", icon: SquarePen },
  { id: "share", label: "Share", icon: Send, dividerAfter: true },
  { id: "album", label: "View Album", thumb: "album" },
  { id: "artist", label: "View Artist", thumb: "artist", dividerAfter: true },
];

export const CONTEXT_TRACK_INDEX = 0;
export const SITE_URL = "https://recreate-murex.vercel.app/";
export const SITE_TITLE = "Rishav Raj - reverse-engineering designs to learn";
export const SITE_SHARE_TEXT =
  "I reverse-engineer designs I like and rebuild them to learn. Check out my website:";

export const PLAYLIST_DEFS: Playlist[] = [
  {
    id: "summer",
    name: "Summer",
    trackIndexes: [1, 2, 3, 4],
    fallbackArt: "bg-gradient-to-br from-[#ffd27a] via-[#ff9d7a] to-[#f56a8f]",
  },
  {
    id: "favorites",
    name: "Favorites",
    trackIndexes: [2, 4],
    fallbackArt: "bg-gradient-to-br from-[#faf8f4] via-[#e2ded7] to-[#b9b4ab]",
  },
  {
    id: "montreal",
    name: "Montreal",
    trackIndexes: [4],
    fallbackArt: "bg-gradient-to-br from-[#dbe7ec] via-[#a9c2cf] to-[#587c92]",
    flower: true,
  },
  {
    id: "aux",
    name: "aux",
    trackIndexes: [1, 2, 4],
    fallbackArt: "bg-gradient-to-br from-[#b9efe2] via-[#6ccfbb] to-[#2b8f7d]",
  },
  {
    id: "spring",
    name: "Spring",
    trackIndexes: [3],
    fallbackArt: "bg-gradient-to-br from-[#eef2f4] via-[#c9d7df] to-[#d9b6bd]",
  },
];

export function formatPlaylistDuration(totalSeconds: number) {
  if (totalSeconds <= 0) return "";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  return `${minutes}m`;
}

export function playlistDuration(playlist: Playlist, tracks: { duration?: number }[]) {
  return playlist.trackIndexes.reduce((total, index) => {
    const track = tracks[index];
    return total + (track?.duration ?? 0);
  }, 0);
}

export const ROW_BASE =
  "group flex w-full cursor-pointer items-center gap-2 rounded-[0.6rem] px-2 text-left text-xs font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-white/70 @min-[380px]:gap-2.5 @min-[380px]:rounded-[0.7rem] @min-[380px]:px-2.5 @min-[380px]:text-[13px] @min-[520px]:rounded-xl @min-[520px]:px-3 @min-[520px]:text-sm";

export const ROW_HEIGHT = "h-7 @min-[520px]:h-8";

export const ROW_ACTIVE = "bg-neutral-200/70 text-neutral-950 dark:bg-white/[0.07] dark:text-white";

export const ICON_CLASS =
  "shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110";

export const MENU_ICON_SIZE = "size-4 @min-[380px]:size-[17px] @min-[520px]:size-[18px]";

export const DIVIDER_CLASS = "my-0.5 h-px bg-neutral-950/[0.06] dark:bg-white/[0.07]";
