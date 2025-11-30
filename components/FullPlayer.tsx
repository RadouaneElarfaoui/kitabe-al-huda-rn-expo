import React from 'react';
import { View, Text, Pressable, Image, Modal, Dimensions, ActivityIndicator } from 'react-native';
import { ChevronDown, Play, Pause, SkipForward, SkipBack, Download, Check, XCircle } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { usePlayer } from '../contexts/PlayerContext';
import { translations } from '../services/translations';

const { width, height } = Dimensions.get('window');

export const FullPlayer = () => {
    const {
        currentTrack,
        isPlaying,
        togglePlayPause,
        settings,
        toggleDownload,
        isFullPlayerVisible,
        closeFullPlayer,
        duration,
        position,
        seekTo,
        isLoading,
        hasError
    } = usePlayer();

    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';
    const isDark = settings.darkMode;

    if (!currentTrack || !isFullPlayerVisible) return null;

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Modal
            visible={isFullPlayerVisible}
            animationType="slide"
            presentationStyle="fullScreen"
            onRequestClose={closeFullPlayer}
        >
            <View className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'} px-6 pt-12`}>
                {/* Header */}
                <View className="flex-row items-center justify-between mb-8">
                    <Pressable onPress={closeFullPlayer} className="p-2">
                        <ChevronDown size={28} color={isDark ? '#f1f5f9' : '#0f172a'} />
                    </Pressable>
                    <Text className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t.nowPlaying || 'Now Playing'}
                    </Text>
                    <View className="w-10" />
                </View>

                {/* Album Art */}
                <View className="items-center mb-8">
                    <Image
                        source={typeof currentTrack.reciter.image === 'string' ? { uri: currentTrack.reciter.image } : currentTrack.reciter.image}
                        className="rounded-2xl bg-slate-200"
                        style={{ width: width - 80, height: width - 80 }}
                    />
                </View>

                {/* Track Info */}
                <View className="mb-8">
                    <Text
                        className={`text-2xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-900'} ${isRtl ? 'text-right' : 'text-left'}`}
                        numberOfLines={1}
                    >
                        {isRtl ? currentTrack.surah.name : currentTrack.surah.englishName}
                    </Text>
                    <Text
                        className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'} ${isRtl ? 'text-right' : 'text-left'}`}
                        numberOfLines={1}
                    >
                        {currentTrack.reciter.name}
                    </Text>
                </View>

                {/* Progress Bar */}
                <View className="mb-4">
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={0}
                        maximumValue={duration}
                        value={position}
                        onSlidingComplete={seekTo}
                        minimumTrackTintColor="#10b981"
                        maximumTrackTintColor={isDark ? '#334155' : '#cbd5e1'}
                        thumbTintColor="#10b981"
                    />
                    <View className="flex-row justify-between">
                        <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {formatTime(position)}
                        </Text>
                        <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {formatTime(duration)}
                        </Text>
                    </View>
                </View>

                {/* Controls */}
                <View className="flex-row items-center justify-center gap-8 mb-8">
                    <Pressable onPress={() => toggleDownload(currentTrack.surah, currentTrack.reciter)}>
                        {currentTrack.isDownloaded ? (
                            <Check size={28} color="#10b981" />
                        ) : (
                            <Download size={28} color={isDark ? '#94a3b8' : '#64748b'} />
                        )}
                    </Pressable>

                    <Pressable className="p-2">
                        <SkipBack size={32} color={isDark ? '#94a3b8' : '#64748b'} />
                    </Pressable>

                    <Pressable
                        onPress={togglePlayPause}
                        className="bg-emerald-600 rounded-full p-5"
                    >
                        {hasError ? (
                            <XCircle size={36} color="white" />
                        ) : isLoading ? (
                            <ActivityIndicator size={36} color="white" />
                        ) : isPlaying ? (
                            <Pause size={36} color="white" fill="white" />
                        ) : (
                            <Play size={36} color="white" fill="white" />
                        )}
                    </Pressable>

                    <Pressable className="p-2">
                        <SkipForward size={32} color={isDark ? '#94a3b8' : '#64748b'} />
                    </Pressable>

                    <View className="w-7" />
                </View>
            </View>
        </Modal>
    );
};
