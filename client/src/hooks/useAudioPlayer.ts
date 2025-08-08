import { useState, useRef, useCallback } from 'react';
import { ProductWithFavorites } from '@shared/schema';

interface AudioPlayerState {
  currentTrack: ProductWithFavorites | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isPlayerVisible: boolean;
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<AudioPlayerState>({
    currentTrack: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isPlayerVisible: false,
  });

  const initializeAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      
      audioRef.current.addEventListener('loadedmetadata', () => {
        setState(prev => ({
          ...prev,
          duration: audioRef.current?.duration || 0
        }));
      });

      audioRef.current.addEventListener('timeupdate', () => {
        setState(prev => ({
          ...prev,
          currentTime: audioRef.current?.currentTime || 0
        }));
      });

      audioRef.current.addEventListener('ended', () => {
        setState(prev => ({
          ...prev,
          isPlaying: false,
          currentTime: 0
        }));
      });

      audioRef.current.addEventListener('error', (e) => {
        console.error('Audio error:', e);
        setState(prev => ({
          ...prev,
          isPlaying: false
        }));
      });
    }
  }, []);

  const playTrack = useCallback((track: ProductWithFavorites) => {
    initializeAudio();
    
    if (!audioRef.current || !track.audioPreviewUrl) return;

    // If same track, toggle play/pause
    if (state.currentTrack?.id === track.id) {
      if (state.isPlaying) {
        audioRef.current.pause();
        setState(prev => ({ ...prev, isPlaying: false }));
      } else {
        audioRef.current.play();
        setState(prev => ({ ...prev, isPlaying: true }));
      }
      return;
    }

    // New track
    audioRef.current.src = track.audioPreviewUrl;
    audioRef.current.load();
    
    setState(prev => ({
      ...prev,
      currentTrack: track,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      isPlayerVisible: true
    }));

    audioRef.current.play().then(() => {
      setState(prev => ({ ...prev, isPlaying: true }));
    }).catch(console.error);
  }, [state.currentTrack, state.isPlaying, initializeAudio]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setState(prev => ({ ...prev, isPlaying: true }));
      }).catch(console.error);
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setState(prev => ({
        ...prev,
        isPlaying: false,
        currentTime: 0
      }));
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setState(prev => ({ ...prev, currentTime: time }));
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      setState(prev => ({ ...prev, volume }));
    }
  }, []);

  const closePlayer = useCallback(() => {
    stop();
    setState(prev => ({
      ...prev,
      isPlayerVisible: false,
      currentTrack: null
    }));
  }, [stop]);

  const formatTime = useCallback((time: number) => {
    if (!isFinite(time)) return '0:00';
    
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  return {
    ...state,
    playTrack,
    pause,
    resume,
    stop,
    seek,
    setVolume,
    closePlayer,
    formatTime,
    togglePlayPause: state.isPlaying ? pause : resume,
  };
}
