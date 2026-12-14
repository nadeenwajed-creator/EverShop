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
});

export default theme;