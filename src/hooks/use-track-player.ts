"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLAYBACK_VOLUME, useTrackCatalog } from "@/lib/track-catalog";

async function probeRangeSupport(src: string): Promise<boolean> {
  try {
    const response = await fetch(src, { method: "GET", headers: { Range: "bytes=0-0" } });
    return response.status === 206 || /content-range/i.test(response.headers.get("content-range") ?? "");
  } catch {
    return false;
  }
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

export function useTrackPlayer(options: { initialIndex?: number; initialProgress?: number } = {}) {
  const { initialIndex = 0, initialProgress = 0 } = options;
  const { tracks, isLoadingTracks } = useTrackCatalog();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(initialProgress);
  const [duration, setDuration] = useState(0);
  const [shuffleOn, setShuffleOn] = useState(true);
  const [repeatOn, setRepeatOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayRef = useRef(false);
  const pendingInitialProgressRef = useRef(initialProgress);
  const isSeekingRef = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);
  const rangeSupportRef = useRef<boolean | null>(null);
  const pendingPreviewRef = useRef<number | null>(null);
  const previewFrameRef = useRef<number | null>(null);

  const currentTrack = tracks[Math.min(currentIndex, Math.max(0, tracks.length - 1))];
  const currentSource = currentTrack?.audioUrl ?? currentTrack?.previewUrl;
  const currentDuration = Math.max(1, duration || currentTrack?.duration || 1);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = PLAYBACK_VOLUME;
  }, []);

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.ended) audio.currentTime = 0;
    audio.volume = PLAYBACK_VOLUME;
    void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, []);

  const clampSeekValue = useCallback(
    (value: number) => {
      const audio = audioRef.current;
      let max = value;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        max = audio.duration;
      } else if (duration > 0) {
        max = duration;
      }
      return Math.min(Math.max(0, value), Math.max(0, max || value));
    },
    [duration],
  );

  const isMediaReady = useCallback((audio: HTMLAudioElement) => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return false;
    if (rangeSupportRef.current === true) return true;
    return audio.readyState >= 1;
  }, []);

  const previewSeek = useCallback(
    (value: number) => {
      isSeekingRef.current = true;
      pendingPreviewRef.current = clampSeekValue(value);
      if (previewFrameRef.current === null) {
        previewFrameRef.current = requestAnimationFrame(() => {
          previewFrameRef.current = null;
          if (pendingPreviewRef.current !== null) {
            setProgress(pendingPreviewRef.current);
            pendingPreviewRef.current = null;
          }
        });
      }
    },
    [clampSeekValue],
  );

  const seek = useCallback(
    (value: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const next = clampSeekValue(value);
      setProgress(next);
      if (!isMediaReady(audio)) {
        pendingSeekRef.current = next;
        isSeekingRef.current = true;
        return;
      }
      if (audio.currentTime === next) {
        isSeekingRef.current = false;
        return;
      }
      const wasPlaying = !audio.paused && !audio.ended;
      try {
        audio.pause();
      } catch {
      }
      try {
        audio.currentTime = next;
      } catch {
        isSeekingRef.current = false;
        setProgress(Math.max(0, audio.currentTime || 0));
        return;
      }
      isSeekingRef.current = true;
      const handleSeeked = () => {
        audio.removeEventListener("seeked", handleSeeked);
        isSeekingRef.current = false;
        setProgress(Math.max(0, audio.currentTime || 0));
        if (wasPlaying) {
          void audio.play().catch(() => {});
        }
      };
      audio.addEventListener("seeked", handleSeeked, { once: true });
    },
    [clampSeekValue, isMediaReady],
  );

  useEffect(() => {
    const audio = audioRef.current;
    const shouldAutoPlay = autoPlayRef.current;
    autoPlayRef.current = false;

    if (!audio) {
      queueMicrotask(() => setIsPlaying(false));
      return;
    }
    audio.pause();
    isSeekingRef.current = false;
    pendingSeekRef.current = null;
    if (!currentSource) {
      audio.removeAttribute("src");
      audio.load();
      queueMicrotask(() => {
        setProgress(0);
        setDuration(0);
        setIsPlaying(false);
      });
      return;
    }
    audio.src = currentSource;
    audio.load();
    audio.volume = PLAYBACK_VOLUME;
    if (currentSource) {
      void probeRangeSupport(currentSource).then((supported) => {
        rangeSupportRef.current = supported;
      });
    }
    queueMicrotask(() => {
      const seededProgress = pendingInitialProgressRef.current;
      pendingInitialProgressRef.current = 0;
      setProgress(
        seededProgress && !shouldAutoPlay
          ? Math.min(seededProgress, currentTrack?.duration ?? seededProgress)
          : 0,
      );
      setDuration(currentTrack?.duration ?? 0);
      if (shouldAutoPlay) {
        playAudio();
      } else {
        setIsPlaying(false);
      }
    });
  }, [currentSource, currentTrack?.duration, playAudio]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    let frame = 0;
    const tick = () => {
      if (!isSeekingRef.current) {
        setProgress(audio.currentTime || 0);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    const applyPendingSeek = () => {
      if (pendingSeekRef.current === null) return;
      if (!isMediaReady(audio)) return;
      const target = pendingSeekRef.current;
      pendingSeekRef.current = null;
      seek(target);
    };
    audio.addEventListener("canplay", applyPendingSeek);
    audio.addEventListener("loadedmetadata", applyPendingSeek);

    return () => {
      cancelAnimationFrame(frame);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("canplay", applyPendingSeek);
      audio.removeEventListener("loadedmetadata", applyPendingSeek);
    };
  }, [seek, isMediaReady]);

  const goToTrack = useCallback(
    (nextIndex: number, autoplay?: boolean) => {
      if (tracks.length === 0) return;
      const audio = audioRef.current;
      autoPlayRef.current =
        autoplay ?? (isPlaying || (audio ? !audio.paused && !audio.ended : false));
      setCurrentIndex(wrapIndex(nextIndex, tracks.length));
      setProgress(0);
    },
    [tracks.length, isPlaying],
  );

  const randomIndex = useCallback(() => {
    if (tracks.length < 2) return currentIndex;
    let index = currentIndex;
    while (index === currentIndex) {
      index = Math.floor(Math.random() * tracks.length);
    }
    return index;
  }, [currentIndex, tracks.length]);

  const previousTrack = useCallback(() => goToTrack(currentIndex - 1), [goToTrack, currentIndex]);

  const nextTrack = useCallback(
    (autoplay?: boolean) => {
      goToTrack(shuffleOn ? randomIndex() : currentIndex + 1, autoplay);
    },
    [shuffleOn, randomIndex, goToTrack, currentIndex],
  );

  const goToNext = useCallback(() => nextTrack(), [nextTrack]);

  const toggleShuffle = useCallback(() => setShuffleOn((value) => !value), []);
  const toggleRepeat = useCallback(() => setRepeatOn((value) => !value), []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => {
      if (repeatOn) {
        audio.currentTime = 0;
        setProgress(0);
        playAudio();
        return;
      }
      nextTrack(true);
    };
    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [repeatOn, nextTrack, playAudio]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentSource) return;
    if (audio.paused) {
      if (!audio.src) audio.src = currentSource;
      playAudio();
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentSource, playAudio]);

  const stop = useCallback(() => {
    isSeekingRef.current = false;
    setIsPlaying(false);
    audioRef.current?.pause();
  }, []);

  return {
    audioRef,
    currentTrack,
    currentDuration,
    progress,
    progressPercent: (progress / currentDuration) * 100,
    isLoadingTracks,
    isPlaying,
    shuffleOn,
    repeatOn,
    hasTracks: tracks.length > 0,
    onSeek: seek,
    onSeekPreview: previewSeek,
    goToPrevious: previousTrack,
    goToNext,
    togglePlay,
    toggleShuffle,
    toggleRepeat,
    stop,
  };
}
