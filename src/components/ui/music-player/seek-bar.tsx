"use client";

import { useRef } from "react";

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

type SeekBarProps = {
  progress: number;
  duration: number;
  hasTrack: boolean;
  onSeek: (value: number) => void;
  onSeekPreview: (value: number) => void;
};

export function SeekBar({ progress, duration, hasTrack, onSeek, onSeekPreview }: SeekBarProps) {
  const isDraggingRef = useRef(false);
  const appliedRef = useRef(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative flex h-5 w-full items-center">
        <div
          aria-hidden="true"
          className="relative h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10"
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-neutral-950 dark:bg-white"
            style={{ width: `${(progress / duration) * 100}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={1}
          value={progress}
          disabled={!hasTrack}
          onPointerDown={() => {
            if (!hasTrack) return;
            isDraggingRef.current = true;
            appliedRef.current = false;
          }}
          onInput={(event) => {
            if (!hasTrack) return;
            const value = Number((event.target as HTMLInputElement).value);
            if (isDraggingRef.current) {
              onSeekPreview(value);
            } else {
              appliedRef.current = true;
              onSeek(value);
            }
          }}
          onChange={(event) => {
            if (!hasTrack || isDraggingRef.current || appliedRef.current) return;
            appliedRef.current = true;
            onSeek(Number(event.target.value));
          }}
          onPointerUp={(event) => {
            if (!hasTrack || !isDraggingRef.current) return;
            isDraggingRef.current = false;
            if (!appliedRef.current) {
              appliedRef.current = true;
              onSeek(Number(event.currentTarget.value));
            }
          }}
          onPointerCancel={(event) => {
            isDraggingRef.current = false;
            if (!appliedRef.current) {
              appliedRef.current = true;
              onSeek(Number(event.currentTarget.value));
            }
          }}
          aria-label="Seek"
          aria-valuetext={`${formatTime(progress)} of ${formatTime(duration)}`}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neutral-950 dark:[&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.25)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-neutral-950 dark:[&::-moz-range-thumb]:bg-white"
        />
      </div>
      <div className="flex items-center justify-between text-xs font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
        <span>{formatTime(progress)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
