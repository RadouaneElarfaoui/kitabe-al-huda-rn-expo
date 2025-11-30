import React from 'react';
import { View, Text, Switch, Pressable, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Moon, PlayCircle, Smartphone, Globe, Info, Heart, Mail, Shield } from 'lucide-react-native';
import { translations } from '../services/translations';
import { usePlayer } from '../contexts/PlayerContext';

export default function SettingsScreen() {
    const { settings, updateSettings, currentTrack } = usePlayer();
    const t = translations[settings.language];
    const isRtl = settings.language === 'ar';

    const toggleSetting = (key: keyof typeof settings) => {
        updateSettings({ ...settings, [key]: !settings[key] });
    };

    const changeLanguage = () => {
        updateSettings({ ...settings, language: settings.language === 'fr' ? 'ar' : 'fr' });
    };

    const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
        <View className="mb-6">
            <Text className="text-emerald-600 dark:text-emerald-400 font-bold text-sm uppercase mb-2 px-4 text-left">
                {title}
            </Text>
            <View className="bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
                {children}
            </View>
        </View>
    );

    const Item = ({ icon: Icon, label, subLabel, value, onToggle, onPress, isLast }: any) => (
        <Pressable
            onPress={onPress}
            className={`flex-row items-center justify-between p-4 ${!isLast ? 'border-b border-slate-50 dark:border-slate-800' : ''}`}
        >
            <View className="flex-row items-center gap-4 flex-1">
                <View className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center">
                    <Icon size={18} color="#64748b" />
                </View>
                <View className="flex-1">
                    <Text className="font-medium text-slate-900 dark:text-slate-100 text-base text-left">
                        {label}
                    </Text>
                    {subLabel && (
                        <Text className="text-xs text-slate-500 dark:text-slate-400 text-left">
                            {subLabel}
                        </Text>
                    )}
                </View>
            </View>
            {onToggle ? (
                <Switch
                    value={value === true || String(value) === 'true'}
                    onValueChange={onToggle}
                    trackColor={{ false: '#e2e8f0', true: '#10b981' }}
                    thumbColor={'#ffffff'}
                />
            ) : (
                <Text className="text-slate-400 text-sm">{value}</Text>
            )}
        </Pressable>
    );

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
            <View className="px-4 pt-2 pb-4 bg-slate-50 dark:bg-slate-950 shadow-sm z-10">
                <Text className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-1 text-left">
                    {t.settings}
                </Text>
            </View>

            <ScrollView className="flex-1">
                <View className="h-4" />

                <Section title={t.general}>
                    <Item
                        icon={Globe}
                        label={t.language}
                        value={t.languageName}
                        onPress={changeLanguage}
                    />
                    <Item
                        icon={Moon}
                        label={t.darkMode}
                        value={settings.darkMode}
                        onToggle={() => toggleSetting('darkMode')}
                        isLast
                    />
                </Section>

                <Section title={t.audio}>
                    <Item
                        icon={PlayCircle}
                        label={t.autoPlay}
                        subLabel={t.autoPlayDesc}
                        value={settings.autoPlay}
                        onToggle={() => toggleSetting('autoPlay')}
                    />
                    <Item
                        icon={Smartphone}
                        label={t.keepScreenOn}
                        value={settings.keepScreenOn}
                        onToggle={() => toggleSetting('keepScreenOn')}
                        isLast
                    />
                </Section>

                <Section title={t.about}>
                    <Item
                        icon={Info}
                        label={t.version}
                        value="1.0.0"
                    />
                    <Item
                        icon={Shield}
                        label={t.privacy}
                        onPress={() => Linking.openURL('https://example.com/privacy')}
                    />
                    <Item
                        icon={Mail}
                        label={t.contact}
                        onPress={() => Linking.openURL('mailto:contact@alkitabe.com')}
                    />
                    <Item
                        icon={Heart}
                        label={t.madeWith}
                        isLast
                    />
                </Section>

                <View style={{ height: currentTrack ? 160 : 80 }} />
            </ScrollView>
        </SafeAreaView>
    );
}
