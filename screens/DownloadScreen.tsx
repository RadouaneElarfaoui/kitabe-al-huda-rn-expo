import React from 'react';
import { View, Text, FlatList, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlayCircle, Trash2 } from 'lucide-react-native';
import { translations } from '../services/translations';
import { usePlayer } from '../contexts/PlayerContext';

export default function DownloadScreen() {
    const { settings, downloads, playTrack, toggleDownload, currentTrack } = usePlayer();
    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
            <View className="px-4 pt-2 pb-4 bg-slate-50 dark:bg-slate-950 shadow-sm z-10">
                <Text className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-1 text-left">
                    {t.downloads}
                </Text>
                <Text className="text-sm text-slate-500 dark:text-slate-400 text-left">
                    {downloads.length} {t.savedFiles}
                </Text>
            </View>

            <FlatList
                data={downloads}
                extraData={[currentTrack, settings]}
                keyExtractor={(item) => `${item.surah.id}-${item.reciter.id}`}
                contentContainerStyle={{ padding: 16, paddingBottom: currentTrack ? 160 : 100 }}
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20">
                        <Text className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                            {t.noDownloads}
                        </Text>
                        <Text className="text-sm text-slate-500 dark:text-slate-400 text-center px-8">
                            {t.noDownloadsDesc}
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <Pressable
                        onPress={() => playTrack(item.surah, item.reciter)}
                        className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mb-3 flex-row items-center gap-4 shadow-sm active:scale-98"
                    >
                        <Image
                            source={typeof item.reciter.image === 'string' ? { uri: item.reciter.image } : item.reciter.image}
                            className="w-12 h-12 rounded-full bg-slate-200"
                        />
                        <View className="flex-1">
                            <Text className="font-semibold text-slate-800 dark:text-slate-200 text-base text-left">
                                {isRtl ? item.surah.name : item.surah.englishName}
                            </Text>
                            <Text className="text-xs text-slate-500 dark:text-slate-400 text-left">
                                {item.reciter.name}
                            </Text>
                        </View>
                        <Pressable
                            onPress={(e) => {
                                e.stopPropagation();
                                toggleDownload(item.surah, item.reciter);
                            }}
                            className="p-2"
                        >
                            <Trash2 size={20} color="#ef4444" />
                        </Pressable>
                        <PlayCircle size={28} color="#10b981" />
                    </Pressable>
                )}
            />
        </SafeAreaView>
    );
}
