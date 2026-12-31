export type TrackMeta = {
  src: string;
  previewUrl?: string;
  duration?: number;
  album?: string;
  albumUrl?: string;
  artistUrl?: string;
  artistImage?: string;
  trackUrl?: string;
};

export type TrackListItem = {
  title: string;
  artist: string;
  audioUrl: string;
  duration: number;
};

export type Track = TrackListItem & TrackMeta;
