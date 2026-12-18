import { createTheme } from '@mui/material/styles';
import { translate as t } from './stores/useLanguageStore.js';

export default function getTheme(mode = 'light', direction = 'ltr') {
    const isDark = mode === 'dark';
    return createTheme({
        direction,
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
            MuiTextField: {
                defaultProps: {
                    slotProps: {
                        htmlInput: ownerState => ({
                            dir: ['email', 'password', 'url', 'tel', 'number'].includes(ownerState.type)
                                || /email|password|code|phone/i.test(ownerState.name || '') ? 'ltr' : 'auto'
                        })
                    }
                }
            },
            MuiInputBase: { styleOverrides: { input: { textAlign: 'start' } } },
            MuiRating: {
                defaultProps: {
                    emptyLabelText: t('No rating'),
                    getLabelText: count => t('{count} Stars', { count })
                }
            },
            MuiPagination: {
                defaultProps: {
                    getItemAriaLabel: (type, number) => {
                        if (type === 'page') return t('Go to page {number}', { number });
                        const labels = { first: 'Go to first page', last: 'Go to last page', next: 'Go to next page', previous: 'Go to previous page' };
                        return t(labels[type]);
                    }
                }
            },
            MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
            MuiButtonBase: {
                styleOverrides: {
                    root: {
                        '&.Mui-focusVisible': {
                            outline: '2px solid',
                            outlineColor: isDark ? '#70D2C8' : '#0D5556',
                            outlineOffset: 2
                        }
                    }
                }
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        transition: 'background-color 220ms ease, color 220ms ease, box-shadow 220ms ease, transform 220ms ease',
                        '@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)': {
                            '&:hover:not(.Mui-disabled)': { transform: 'translateY(-1px)' },
                            '&:active:not(.Mui-disabled)': { transform: 'translateY(0)' }
                        },
                        '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
                    }
                }
            },
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        transition: 'background-color 220ms ease, color 220ms ease, box-shadow 220ms ease',
                        '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
                    }
                }
            }
        }
    });
}
