import React, { createContext, useContext, useState } from 'react';
import { useAudioPlayer, createAudioPlayer, AudioPlayer, AudioStatus } from 'expo-audio';
import { getAudioForSurah, getAudioForReciter } from '../services/mockData';
import { getFacebookVideoDirectUrl } from '../services/facebookExtractor';
import { Surah, Reciter, AppSettings } from '../types';
import { useAsyncStorage } from '../hooks/useAsyncStorage';

interface Track {
    surah: Surah;
    reciter: Reciter;
    url: string;
    isDownloaded: boolean;
}

interface Download {
    surah: Surah;
    reciter: Reciter;
}

interface PlayerContextType {
    currentTrack: Track | null;
    isPlaying: boolean;
    isLoading: boolean;
    hasError: boolean;
    playTrack: (surah: Surah, reciter: Reciter) => Promise<void>;
    togglePlayPause: () => void;
    closePlayer: () => void;
    settings: AppSettings;
    updateSettings: (newSettings: AppSettings) => void;
    downloads: Download[];
    toggleDownload: (surah: Surah, reciter: Reciter) => void;
    isFullPlayerVisible: boolean;
    openFullPlayer: () => void;
    closeFullPlayer: () => void;
    duration: number;
    position: number;
    seekTo: (position: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [player, setPlayer] = useState<any>(null);
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isFullPlayerVisible, setIsFullPlayerVisible] = useState(false);
    const [duration, setDuration] = useState(0);
    const [position, setPosition] = useState(0);

    const [rawSettings, setSettings] = useAsyncStorage<AppSettings>('settings', {
        language: 'ar',
        darkMode: false,
        autoPlay: true,
        keepScreenOn: false,
    });

    // Sanitize settings to ensure booleans are actually booleans
    const settings: AppSettings = {
        language: rawSettings.language,
        darkMode: rawSettings.darkMode === true || String(rawSettings.darkMode) === 'true',
        autoPlay: rawSettings.autoPlay === true || String(rawSettings.autoPlay) === 'true',
        keepScreenOn: rawSettings.keepScreenOn === true || String(rawSettings.keepScreenOn) === 'true',
    };

    const [downloads, setDownloads] = useAsyncStorage<Download[]>('downloads', []);

    const playTrack = async (surah: Surah, reciter: Reciter) => {
        try {
            setIsLoading(true);
            setHasError(false);

            // Stop current player
            if (player) {
                player.pause();
                player.remove();
                setPlayer(null);
            }

            // Find audio mapping
            const mapping = getAudioForSurah(surah.id).find(m => m.reciterId === reciter.id);
            if (!mapping) {
                console.error('No audio found for this combination');
                return;
            }

            let audioUrl = mapping.audioUrl;

            // Check if it's a Facebook URL and extract direct link
            if (audioUrl.includes('facebook.com')) {
                console.log('🔍 Detected Facebook URL, extracting direct link...');
                const directUrl = await getFacebookVideoDirectUrl(audioUrl);

                if (!directUrl) {
                    console.error('❌ Failed to extract direct URL from Facebook');
                    setIsLoading(false);
                    setHasError(true);
                    return;
                }

                console.log('✅ Using direct URL');
                audioUrl = directUrl;
            }

            const isDownloaded = downloads.some(d => d.surah.id === surah.id && d.reciter.id === reciter.id);

            // Create new player with the (possibly extracted) URL
            const newPlayer = createAudioPlayer(audioUrl);
            setPlayer(newPlayer);
            setCurrentTrack({ surah, reciter, url: audioUrl, isDownloaded });
            setIsPlaying(true);

            newPlayer.addListener('playbackStatusUpdate', (status: AudioStatus) => {
                if (status.isLoaded) {
                    setDuration(status.duration || 0);
                    setPosition(status.currentTime || 0);

                    if (status.didJustFinish) {
                        setIsPlaying(false);
                        setPosition(0);
                        // Handle auto-play next here if needed
                    } else {
                        setIsPlaying(status.playing);
                    }
                }
            });

            newPlayer.play();
            setIsLoading(false);

        } catch (error) {
            console.error("Error playing audio", error);
            setIsLoading(false);
            setHasError(true);
        }
    };

    const togglePlayPause = () => {
        if (!player) return;
        if (isPlaying) {
            player.pause();
        } else {
            player.play();
        }
    };

    const closePlayer = () => {
        if (player) {
            player.pause();
            player.remove();
            setPlayer(null);
        }
        setCurrentTrack(null);
        setIsPlaying(false);
    };

    const toggleDownload = (surah: Surah, reciter: Reciter) => {
        const existingIndex = downloads.findIndex(
            d => d.surah.id === surah.id && d.reciter.id === reciter.id
        );

        if (existingIndex !== -1) {
            // Remove download
            setDownloads(prev => prev.filter((_, i) => i !== existingIndex));
            if (currentTrack && currentTrack.surah.id === surah.id && currentTrack.reciter.id === reciter.id) {
                setCurrentTrack({ ...currentTrack, isDownloaded: false });
            }
        } else {
            // Add download
            setDownloads(prev => [...prev, { surah, reciter }]);
            if (currentTrack && currentTrack.surah.id === surah.id && currentTrack.reciter.id === reciter.id) {
                setCurrentTrack({ ...currentTrack, isDownloaded: true });
            }
        }
    };

    const openFullPlayer = () => {
        setIsFullPlayerVisible(true);
    };

    const closeFullPlayer = () => {
        setIsFullPlayerVisible(false);
    };

    const seekTo = async (newPosition: number) => {
        if (player) {
            await player.seekTo(newPosition);
            setPosition(newPosition);
        }
    };

    return (
        <PlayerContext.Provider value={{
            currentTrack,
            isPlaying,
            isLoading,
            hasError,
            playTrack,
            togglePlayPause,
            closePlayer,
            settings,
            updateSettings: setSettings,
            downloads,
            toggleDownload,
            isFullPlayerVisible,
            openFullPlayer,
            closeFullPlayer,
            duration,
            position,
            seekTo
        }}>
            {children}
        </PlayerContext.Provider>
    );
};

export const usePlayer = () => {
    const context = useContext(PlayerContext);
    if (!context) {
        throw new Error('usePlayer must be used within a PlayerProvider');
    }
    return context;
};
