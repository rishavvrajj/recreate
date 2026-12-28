import type { ComponentType } from "react";
import { MusicPlayer } from "@/components/ui/music-player";
import { ProfileCard } from "@/components/ui/profile-card";
import { Calendar } from "@/components/ui/calendar";

export type LibraryComponent = {
    id: string;
    name: string;
    description: string;
    component: ComponentType;
};

export const registry: LibraryComponent[] = [
    {
        id: "music-player",
        name: "MusicPlayer",
        description: "A compact music pill that expands into a player with playback, seek, shuffle and repeat.",
        component: MusicPlayer,
    },
    {
        id: "calendar",
        name: "Calendar",
        description: "A compact date card that opens a month picker to choose a single day.",
        component: Calendar,
    },
    {
        id: "profile-card",
        name: "ProfileCard",
        description: "A profile trigger that expands into a card with cover, bio, stats and social links.",
        component: ProfileCard,
    },
];
