import type { ComponentType } from "react";
import { MusicPlayer } from "@/components/ui/music-player";
import { TrackMenu } from "@/components/ui/track-menu";
import { Calendar } from "@/components/ui/calendar";
import { ContactDock } from "@/components/ui/contact-dock";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { TagCombobox } from "@/components/ui/tag-combobox";

/**
 * Largest footprint (in px) of a component's expanded surface. The preview tile
 * in `src/app/page.tsx` grows to fit this frame plus its own padding, so each
 * component gets the space it needs without changing the shared 4:3 stage.
 */
export type ComponentFrame = {
    maxWidth: number;
    maxHeight: number;
};

export type LibraryComponent = {
    id: string;
    name: string;
    description: string;
    component: ComponentType;
    frame?: ComponentFrame;
};

export const registry: LibraryComponent[] = [
    {
        id: "music-player",
        name: "MusicPlayer",
        description: "A compact music pill that expands into a player with playback, seek, shuffle and repeat.",
        component: MusicPlayer,
        frame: { maxWidth: 384, maxHeight: 232 },
    },
    {
        id: "calendar",
        name: "Calendar",
        description: "A compact date card that opens a month picker to choose a single day.",
        component: Calendar,
        frame: { maxWidth: 384, maxHeight: 400 },
    },
    {
        id: "track-menu",
        name: "TrackMenu",
        description: "A music context menu with real track playback, playlists and a floating submenu powered by iTunes.",
        component: TrackMenu,
        frame: { maxWidth: 456, maxHeight: 316 },
    },
    {
        id: "contact-dock",
        name: "ContactDock",
        description: "A creator contact dock with verified profile, rating, like button and quick actions.",
        component: ContactDock,
        frame: { maxWidth: 384, maxHeight: 180 },
    },
    {
        id: "reaction-bar",
        name: "ReactionBar",
        description: "A video action bar with a combined like/dislike pill, share, bookmark and more menu.",
        component: ReactionBar,
        frame: { maxWidth: 384, maxHeight: 112 },
    },
    {
        id: "tag-combobox",
        name: "TagCombobox",
        description: "A tag input with removable chips, live suggestions, loading state and keyboard navigation.",
        component: TagCombobox,
        frame: { maxWidth: 384, maxHeight: 232 },
    },
];
