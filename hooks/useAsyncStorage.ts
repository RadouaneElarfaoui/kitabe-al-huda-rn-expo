import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useAsyncStorage<T>(key: string, defaultValue: T) {
    const [value, setValue] = useState<T>(defaultValue);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load on mount
    useEffect(() => {
        (async () => {
            try {
                const json = await AsyncStorage.getItem(key);
                if (json != null) {
                    setValue(JSON.parse(json));
                }
            } catch (e) {
                console.error("Failed to load async storage key: " + key, e);
            } finally {
                setIsLoaded(true);
            }
        })();
    }, [key]);

    // Persist on change
    const setStoredValue = async (newVal: T | ((prev: T) => T)) => {
        try {
            const valueToStore = newVal instanceof Function ? newVal(value) : newVal;
            setValue(valueToStore);
            await AsyncStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (e) {
            console.error("Failed to save async storage key: " + key, e);
        }
    };

    return [value, setStoredValue, isLoaded] as const;
}
