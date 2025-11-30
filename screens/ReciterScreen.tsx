import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, PlayCircle, XCircle } from 'lucide-react-native';
import { MOCK_RECITERS, getAudioForReciter, getFullTrackDetails } from '../services/mockData';
import { translations } from '../services/translations';
import { usePlayer } from '../contexts/PlayerContext';
import { Reciter } from '../types';

export default function ReciterScreen() {
    const { settings, playTrack, currentTrack, isLoading, hasError } = usePlayer();
    const [search, setSearch] = useState('');

    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';

    const filteredReciters = MOCK_RECITERS.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase())
    );

    const handlePlayRandom = async (reciter: Reciter) => {
        const tracks = getAudioForReciter(reciter.id);
        if (tracks.length > 0) {
            const firstTrack = tracks[0];
            const details = getFullTrackDetails(firstTrack);
            if (details) {
                await playTrack(details.surah, reciter);
            }
        } else {
            alert(t.noRecitationReciter);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
            <View className="px-4 pt-2 pb-4 bg-slate-50 dark:bg-slate-950 shadow-sm z-10">
                <Text className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-4 text-left">
                    {t.reciters}
                </Text>
                <View className="relative">
                    <View className="absolute left-3 top-3 z-10">
                        <Search size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        placeholder={t.searchReciter}
                        placeholderTextColor="#94a3b8"
                        className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 ${isRtl ? 'text-right' : 'text-left'}`}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <FlatList
                data={filteredReciters}
                extraData={[currentTrack, settings]}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, paddingBottom: currentTrack ? 160 : 100 }}
                renderItem={({ item }) => (
                    <Pressable
                        onPress={() => handlePlayRandom(item)}
                        className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mb-3 flex-row items-center gap-4 shadow-sm active:scale-98"
                    >
                        <Image
                            source={typeof item.image === 'string' ? { uri: item.image } : item.image}
                            className="w-16 h-16 rounded-full bg-slate-200"
                        />
                        <View className="flex-1">
                            <Text className="font-semibold text-slate-800 dark:text-slate-200 text-lg text-left">
                                {item.name}
                            </Text>
                            <Text className="text-xs text-slate-500 dark:text-slate-400 text-left">
                                {getAudioForReciter(item.id).length} {t.reciterAvailable}
                            </Text>
                        </View>
                        {hasError ? (
                            <XCircle size={32} color="#ef4444" />
                        ) : isLoading ? (
                            <ActivityIndicator size="large" color="#10b981" />
                        ) : (
                            <PlayCircle size={32} color="#10b981" />
                        )}
                    </Pressable>
                )}
            />
        </SafeAreaView>
    );
}
