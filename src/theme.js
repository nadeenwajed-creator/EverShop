import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#0D5556',
        },
        secondary: {
            main: '#D8BF9E',
        },
        background: {
            default: '#F5F0E8',
            paper: '#FFFFFF',
        },
        text: {
            primary: '#103E47',
            secondary: '#4A656B',
        },
        success: {
            main: '#1B6B4A',
        },
        error: {
            main: '#BA1A1A',
        },
        warning: {
            main: '#9A6314',
        },
    },
    typography: {
        fontFamily: 'Inter, Arial, sans-serif',
    },
    shape: {
        borderRadius: 12,
    },
});

export default theme;