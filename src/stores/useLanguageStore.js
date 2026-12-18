import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import en from '../locales/en.js';
import ar from '../locales/ar.js';

export const useLanguageStore = create(persist((set) => ({
    language: 'en',
    setLanguage: language => set({ language: language === 'ar' ? 'ar' : 'en' })
}), {
    name: 'ever-shop-language',
    partialize: state => ({ language: state.language }),
    merge: (saved, state) => ({ ...state, language: saved?.language === 'ar' ? 'ar' : 'en' })
}));

export function translate(key, values = {}) {
    if (typeof key !== 'string') return key;
    const messages = useLanguageStore.getState().language === 'ar' ? ar : en;
    const text = key.split('\n').map(line => Object.hasOwn(messages, line) ? messages[line] : line).join('\n');
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

export function useTranslation() {
    useLanguageStore(state => state.language);
    return translate;
}
