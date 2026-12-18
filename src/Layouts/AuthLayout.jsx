import { Outlet } from 'react-router';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { useThemeStore } from '../stores/useThemeStore';
import { useLanguageStore, useTranslation } from '../stores/useLanguageStore';

export default function AuthLayout() {
    const t = useTranslation();
    const mode = useThemeStore(state => state.mode);
    const toggleTheme = useThemeStore(state => state.toggleTheme);
    const language = useLanguageStore(state => state.language);
    const setLanguage = useLanguageStore(state => state.setLanguage);

    return (
        <Box sx={{ minHeight: '100vh' }}>
            <Box sx={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5, px: { xs: 2, sm: 3 } }}>
                <IconButton color="primary" size="small" onClick={toggleTheme}
                    aria-label={mode === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
                    title={mode === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}>
                    {mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
                </IconButton>
                <IconButton color="primary" size="small"
                    onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                    aria-label={language === 'en' ? t('Switch to Arabic') : t('Switch to English')}
                    title={language === 'en' ? t('Switch to Arabic') : t('Switch to English')}
                    sx={{ fontSize: 12, fontWeight: 700, width: 32, height: 32 }}>
                    {language.toUpperCase()}
                </IconButton>
            </Box>
            <Box sx={{ '& > .MuiBox-root': { minHeight: 'calc(100dvh - 56px)' } }}>
                <Outlet />
            </Box>
        </Box>
    );
}
