import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(persist((set) => ({
    mode: 'light',
    toggleTheme: () => set(state => ({ mode: state.mode === 'light' ? 'dark' : 'light' }))
}), {
    name: 'ever-shop-theme',
    partialize: state => ({ mode: state.mode }),
    merge: (saved, state) => ({ ...state, mode: saved?.mode === 'dark' ? 'dark' : 'light' })
}));
