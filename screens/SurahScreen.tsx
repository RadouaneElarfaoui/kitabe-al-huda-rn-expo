import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, Modal, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, PlayCircle, X, XCircle } from 'lucide-react-native';
import { MOCK_SURAHS, MOCK_RECITERS, getAudioForSurah } from '../services/mockData';
import { translations } from '../services/translations';
import { usePlayer } from '../contexts/PlayerContext';
import { Surah, Reciter } from '../types';

export default function SurahScreen() {
    const { settings, playTrack, currentTrack, isLoading, hasError } = usePlayer();
    const [search, setSearch] = useState('');
    const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);

    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';

    const filteredSurahs = MOCK_SURAHS.filter(s =>
        s.englishName.toLowerCase().includes(search.toLowerCase()) ||
        s.frenchName.toLowerCase().includes(search.toLowerCase()) ||
        s.name.includes(search) ||
        s.id.toString().includes(search)
    );

    const handlePlay = async (surah: Surah, reciter: Reciter) => {
        await playTrack(surah, reciter);
        setSelectedSurah(null);
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
            {/* Header */}
            <View className="px-4 pt-2 pb-4 bg-slate-50 dark:bg-slate-950 shadow-sm z-10">
                <Text className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-4 text-left">
                    {t.surahs}
                </Text>
                <View className="relative">
                    <View className="absolute left-3 top-3 z-10">
                        <Search size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        placeholder={t.searchSurah}
                        placeholderTextColor="#94a3b8"
                        className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 ${isRtl ? 'text-right' : 'text-left'}`}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            {/* List */}
            <FlatList
                data={filteredSurahs}
                extraData={[currentTrack, settings]}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ padding: 16, paddingBottom: currentTrack ? 160 : 100 }}
                renderItem={({ item }) => (
                    <Pressable
                        onPress={() => setSelectedSurah(item)}
                        className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mb-3 flex-row items-center justify-between shadow-sm active:scale-98"
                    >
                        <View className="flex-row items-center gap-4">
                            <View className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 items-center justify-center">
                                <Text className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                                    {item.id}
                                </Text>
                            </View>
                            <View>
                                <Text className="font-semibold text-slate-800 dark:text-slate-200 text-lg text-left">
                                    {isRtl ? item.name : item.englishName}
                                </Text>
                                <Text className="text-xs text-slate-500 dark:text-slate-400 text-left">
                                    {isRtl ? item.englishName : item.frenchName} • {item.verses} {t.verses}
                                </Text>
                            </View>
                        </View>
                        <View className="items-end">
                            <Text className="text-xl font-bold text-slate-700 dark:text-slate-300">
                                {isRtl ? (item.verses > 100 ? t.medinan : t.meccan) : item.name}
                            </Text>
                        </View>
                    </Pressable>
                )}
            />

            {/* Reciter Modal */}
            <Modal
                visible={!!selectedSurah}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedSurah(null)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white dark:bg-slate-900 rounded-t-2xl p-6 max-h-[80%]">
                        <View className="flex-row justify-between items-center mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <View>
                                <Text className="font-bold text-lg text-slate-900 dark:text-slate-100 text-left">
                                    {t.chooseReciter}
                                </Text>
                                <Text className="text-sm text-slate-500 dark:text-slate-400 text-left">
                                    {t.for} {selectedSurah ? (isRtl ? selectedSurah.name : selectedSurah.englishName) : ''}
                                </Text>
                            </View>
                            <Pressable
                                onPress={() => setSelectedSurah(null)}
                                className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full"
                            >
                                <X size={20} color="#64748b" />
                            </Pressable>
                        </View>

                        <FlatList
                            data={selectedSurah ? getAudioForSurah(selectedSurah.id) : []}
                            keyExtractor={(item) => item.reciterId}
                            ListEmptyComponent={
                                <Text className="text-center py-8 text-slate-500 dark:text-slate-400">
                                    {t.noRecitationSurah}
                                </Text>
                            }
                            renderItem={({ item }) => {
                                const reciter = MOCK_RECITERS.find(r => r.id === item.reciterId);
                                if (!reciter) return null;
                                return (
                                    <Pressable
                                        onPress={() => selectedSurah && handlePlay(selectedSurah, reciter)}
                                        className="flex-row items-center gap-3 p-3 rounded-lg mb-2 active:bg-emerald-50 dark:active:bg-emerald-900/20"
                                    >
                                        <Image
                                            source={typeof reciter.image === 'string' ? { uri: reciter.image } : reciter.image}
                                            className="w-10 h-10 rounded-full bg-slate-200"
                                        />
                                        <View className="flex-1">
                                            <Text className="font-medium text-slate-800 dark:text-slate-200 text-left">
                                                {reciter.name}
                                            </Text>
                                        </View>
                                        {hasError ? (
                                            <XCircle size={24} color="#ef4444" />
                                        ) : isLoading ? (
                                            <ActivityIndicator size="small" color="#10b981" />
                                        ) : (
                                            <PlayCircle size={24} color="#cbd5e1" />
                                        )}
                                    </Pressable>
                                );
                            }}
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
