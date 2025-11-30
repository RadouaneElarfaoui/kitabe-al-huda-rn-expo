import React, { useEffect } from 'react';
import { View, Text, Pressable, Image, Dimensions, ActivityIndicator } from 'react-native';
import { Play, Pause, X, SkipForward, SkipBack, Download, Check, XCircle } from 'lucide-react-native';
import { usePlayer } from '../contexts/PlayerContext';
import { translations } from '../services/translations';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

export const Player = () => {
    const { currentTrack, isPlaying, togglePlayPause, closePlayer, settings, toggleDownload, openFullPlayer, isLoading, hasError } = usePlayer();
    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';

    useEffect(() => {
        if (isPlaying && settings.keepScreenOn) {
            activateKeepAwakeAsync();
        } else {
            deactivateKeepAwake();
        }
    }, [isPlaying, settings.keepScreenOn]);

    if (!currentTrack) return null;

    return (
        <Pressable
            onPress={openFullPlayer}
            className="absolute bottom-[50px] left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-lg px-4 py-3 flex-row items-center justify-between z-50"
        >
            <View className="flex-row items-center gap-3 flex-1">
                <Image
                    source={typeof currentTrack.reciter.image === 'string' ? { uri: currentTrack.reciter.image } : currentTrack.reciter.image}
                    className="w-10 h-10 rounded-full bg-slate-200"
                />
                <View className="flex-1">
                    <Text className="font-semibold text-slate-900 dark:text-slate-100 text-sm text-left" numberOfLines={1}>
                        {isRtl ? currentTrack.surah.name : currentTrack.surah.englishName}
                    </Text>
                    <Text className="text-xs text-slate-500 dark:text-slate-400 text-left" numberOfLines={1}>
                        {currentTrack.reciter.name}
                    </Text>
                </View>
            </View>

            <View className="flex-row items-center gap-4">
                <Pressable onPress={(e) => { e.stopPropagation(); toggleDownload(currentTrack.surah, currentTrack.reciter); }}>
                    {currentTrack.isDownloaded ? (
                        <Check size={20} color="#10b981" />
                    ) : (
                        <Download size={20} color="#94a3b8" />
                    )}
                </Pressable>

                <Pressable onPress={(e) => { e.stopPropagation(); togglePlayPause(); }} className="bg-emerald-600 rounded-full p-2">
                    {hasError ? (
                        <XCircle size={24} color="white" />
                    ) : isLoading ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : isPlaying ? (
                        <Pause size={24} color="white" fill="white" />
                    ) : (
                        <Play size={24} color="white" fill="white" />
                    )}
                </Pressable>

                <Pressable onPress={(e) => { e.stopPropagation(); closePlayer(); }}>
                    <X size={20} color="#94a3b8" />
                </Pressable>
            </View>
        </Pressable>
    );
};
