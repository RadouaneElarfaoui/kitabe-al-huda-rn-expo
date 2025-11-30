export enum AppTab {
  SURAHS = 'surahs',
  RECITERS = 'reciters',
  DOWNLOADS = 'downloads',
  SETTINGS = 'settings'
}

export interface Surah {
  id: number;
  name: string; // Arabic name
  englishName: string;
  frenchName: string;
  verses: number;
}

export interface Reciter {
  id: string;
  name: string;
  image?: string | number; // string for URLs, number for local require()
}

export interface Track {
  surah: Surah;
  reciter: Reciter;
  url: string;
  isDownloaded: boolean;
  // In React Native, we might store the sound object here if needed, 
  // but usually we just track the current playing item.
}

export interface AudioMapping {
  surahId: number;
  reciterId: string;
  audioUrl: string;
}

export interface AppSettings {
  darkMode: boolean;
  autoPlay: boolean;
  keepScreenOn: boolean;
  language: 'fr' | 'ar' | 'en';
}
