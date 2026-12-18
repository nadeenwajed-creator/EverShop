import { RouterProvider } from 'react-router/dom';
import router from './router';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from '@mui/stylis-plugin-rtl';
import { translate as t, useLanguageStore } from './stores/useLanguageStore';
import CloseIcon from '@mui/icons-material/Close';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import getTheme from './theme';
import { useThemeStore } from './stores/useThemeStore';
import Box from '@mui/material/Box';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuthStore } from './stores/useAuthStore';
import { clearCartData } from './hooks/useCartMutations';

import {
    QueryClient,
    QueryClientProvider
} from '@tanstack/react-query';

const queryClient = new QueryClient();
const ltrCache = createCache({ key: 'mui' });
const rtlCache = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] });

export default function App() {
    const mode = useThemeStore(state => state.mode);
    const language = useLanguageStore(state => state.language);
    const direction = language === 'ar' ? 'rtl' : 'ltr';
    const theme = useMemo(() => getTheme(mode, direction), [mode, direction]);
    useLayoutEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = direction;
        toast.dismiss();
        toast.clearWaitingQueue();
    }, [language, direction]);
    useEffect(() => {
        document.documentElement.style.colorScheme = mode;
        document.documentElement.style.backgroundColor = theme.palette.background.default;
    }, [mode, theme]);

    useEffect(() => useAuthStore.subscribe((state, previous) => {
        if (state.sessionId !== previous.sessionId) {
            clearCartData(queryClient);
            toast.dismiss();
            toast.clearWaitingQueue();
        }
    }), []);

    return (
        <CacheProvider value={language === 'ar' ? rtlCache : ltrCache}>
            <ThemeProvider theme={theme}>
                <CssBaseline enableColorScheme />
                <QueryClientProvider client={queryClient}>
                    <RouterProvider router={router} />
                    <Box sx={{
                        '--toastify-font-family': 'Inter, Arial, sans-serif',
                        '--toastify-color-success': theme.palette.primary.main,
                        '--toastify-color-progress-success': theme.palette.primary.main,
                        '--toastify-color-error': theme.palette.error.main,
                        '--toastify-color-warning': theme.palette.warning.main,
                        '& .Toastify__toast': { borderRadius: '12px', color: 'text.primary', bgcolor: 'background.paper' },
                        '& .Toastify__toast-container': { maxWidth: 'calc(100vw - 32px)' }
                    }}>
                        <ToastContainer position="top-right" autoClose={4000} limit={3} theme={mode} rtl={language === 'ar'}
                            ariaLabel={t('Notifications (Alt+T)')}
                            closeButton={({ closeToast, theme: toastTheme }) => (
                                <button type="button" className={`Toastify__close-button Toastify__close-button--${toastTheme}`}
                                    aria-label={t('Close notification')}
                                    onClick={event => { event.stopPropagation(); closeToast(true); }}>
                                    <CloseIcon />
                                </button>
                            )} />
                    </Box>
                </QueryClientProvider>
            </ThemeProvider>
        </CacheProvider>
    );
}
