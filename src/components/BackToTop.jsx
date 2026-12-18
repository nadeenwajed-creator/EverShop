import { useTranslation } from '../stores/useLanguageStore';
import { useEffect, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import useMediaQuery from '@mui/material/useMediaQuery';

export default function BackToTop() {
    const t = useTranslation();
    const [visible, setVisible] = useState(false);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    useEffect(() => {
        const handleScroll = () => setVisible(window.scrollY > 300);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!visible) return null;

    return (
        <IconButton aria-label={t("Back to top")}
            onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })}
            sx={{
                position: 'fixed',
                right: { xs: 16, sm: 24 },
                bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
                width: 44,
                height: 44,
                zIndex: theme => theme.zIndex.appBar - 1,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                border: 1,
                borderColor: 'background.paper',
                boxShadow: 3,
                '&:hover': { bgcolor: 'primary.dark' }
            }}>
            <KeyboardArrowUpIcon />
        </IconButton>
    );
}
