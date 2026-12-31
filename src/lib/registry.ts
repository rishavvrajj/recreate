import { createElement, type ComponentType } from "react";
import { MusicPlayer } from "@/components/ui/music-player";
import { TrackMenu } from "@/components/ui/track-menu";
import { Calendar } from "@/components/ui/calendar";
import { ContactDock } from "@/components/ui/contact-dock";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { TagCombobox } from "@/components/ui/tag-combobox";

/**
 * Largest footprint (in px) of a component's expanded surface. Preview stages
 * grow to fit this frame plus their own padding, so each component gets the
 * space it needs without changing the shared stage.
 */
export type ComponentFrame = {
    maxWidth: number;
    maxHeight: number;
};

export type LibraryComponent = {
    id: string;
    /** Two-digit study number shown beside the label. */
    index: string;
    /** Short display title used on the landing page. */
    title: string;
    /** Component export name. */
    name: string;
    description: string;
    tags: string[];
    component: ComponentType;
    /** Optional pre-configured instance shown on the landing page. */
    preview?: ComponentType;
    frame?: ComponentFrame;
};

function AudioPlayerPreview() {
    const Player = MusicPlayer as ComponentType<{
        defaultOpen?: boolean;
        initialTrackIndex?: number;
        initialProgress?: number;
    }>;
    return createElement(Player, {
        defaultOpen: true,
        initialTrackIndex: 1,
        initialProgress: 144,
    });
}

function SeasonWidgetPreview() {
    const Widget = Calendar as ComponentType<{
        inline?: boolean;
        defaultOpen?: boolean;
    }>;
    // No fixed initialDate: the preview opens on the real current day and
    // rolls over automatically at midnight.
    return createElement(Widget, {
        inline: true,
        defaultOpen: true,
    });
}

export const registry: LibraryComponent[] = [
    {
        id: "music-player",
        index: "01",
        title: "Audio Player",
        name: "MusicPlayer",
        description: "A compact music player with minimal controls.",
        tags: ["Media", "Player"],
        component: MusicPlayer,
        preview: AudioPlayerPreview,
        frame: { maxWidth: 384, maxHeight: 232 },
    },
    {
        id: "calendar",
        index: "02",
        title: "Season Widget",
        name: "Calendar",
        description: "A minimal seasonal indicator.",
        tags: ["Utility", "Date"],
        component: Calendar,
        preview: SeasonWidgetPreview,
        frame: { maxWidth: 384, maxHeight: 400 },
    },
    {
        id: "track-menu",
        index: "03",
        title: "Context Menu",
        name: "TrackMenu",
        description: "A rich menu for quick actions.",
        tags: ["Menu", "Interaction"],
        component: TrackMenu,
        frame: { maxWidth: 456, maxHeight: 316 },
    },
    {
        id: "contact-dock",
        index: "04",
        title: "Profile Card",
        name: "ContactDock",
        description: "A clean profile summary.",
        tags: ["User", "Profile"],
        component: ContactDock,
        frame: { maxWidth: 384, maxHeight: 180 },
    },
    {
        id: "reaction-bar",
        index: "05",
        title: "Interaction Bar",
        name: "ReactionBar",
        description: "Compact actions for engagement.",
        tags: ["Actions", "Tools"],
        component: ReactionBar,
        frame: { maxWidth: 384, maxHeight: 112 },
    },
    {
        id: "tag-combobox",
        index: "06",
        title: "Dropdown",
        name: "TagCombobox",
        description: "Smart suggestions with categories.",
        tags: ["Select", "Filter"],
        component: TagCombobox,
        frame: { maxWidth: 384, maxHeight: 232 },
    },
];
