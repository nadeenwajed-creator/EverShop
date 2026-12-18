import { createTheme } from '@mui/material/styles';

export default function getTheme(mode = 'light') {
    const isDark = mode === 'dark';
    return createTheme({
        palette: {
            mode: isDark ? 'dark' : 'light',
            primary: {
                main: isDark ? '#70D2C8' : '#0D5556',
                contrastText: isDark ? '#071F24' : '#fff',
            },
            secondary: {
                main: '#D8BF9E',
            },
            background: {
                default: isDark ? '#101820' : '#F5F0E8',
                paper: isDark ? '#19262F' : '#FFFFFF',
            },
            text: {
                primary: isDark ? '#E6EEF2' : '#103E47',
                secondary: isDark ? '#B4C4CD' : '#4A656B',
            },
            success: {
                main: isDark ? '#8ED8B4' : '#1B6B4A',
            },
            error: {
                main: isDark ? '#FFB4AB' : '#BA1A1A',
            },
            warning: {
                main: isDark ? '#E8BD75' : '#9A6314',
            },
            brand: { main: isDark ? '#12313A' : '#0D5556' },
            border: { main: isDark ? '#40525E' : '#D9D2C5' },
        },
        typography: {
            fontFamily: 'Inter, Arial, sans-serif',
            h1: { fontWeight: 700 },
            h2: { fontWeight: 700 },
            h3: { fontWeight: 600 },
            h4: { fontWeight: 600 },
            h5: { fontWeight: 600 },
            h6: { fontWeight: 600 },
            button: {
                textTransform: 'none',
                fontWeight: 600,
            },
        },
        shape: {
            borderRadius: 12,
        },
        components: {
            MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } }
        }
    });
}
