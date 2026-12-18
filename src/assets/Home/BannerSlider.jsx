import { useTranslation } from '../../stores/useLanguageStore';
import { useState } from 'react';
import { Link } from 'react-router';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

export default function BannerSlider({ banners }) {
    const t = useTranslation();
    const [activeIndex, setActiveIndex] = useState(0);

    if (banners.length === 0) {
        return <Alert severity="info">{t("No featured banners available.")}</Alert>;
    }

    const index = Math.min(activeIndex, banners.length - 1);
    const banner = banners[index];
    const categoryLink = banner.linkType === 'Category' && banner.linkValue
        ? `/shop?categoryId=${encodeURIComponent(banner.linkValue)}` : null;

    const changeBanner = direction => {
        setActiveIndex((index + direction + banners.length) % banners.length);
    };

    return (
        <Box component="section" aria-label={t("Featured collections")} aria-roledescription={t('carousel')}>
            <Box component="h1" sx={{ position: 'absolute', width: '1px', height: '1px',
                overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>EverShop</Box>
            <Box component={categoryLink ? Link : 'div'} to={categoryLink || undefined}
                aria-label={categoryLink ? t('Explore {name}', { name: banner.title || t('featured collection') }) : undefined}
                sx={{
                display: 'block',
                bgcolor: 'background.paper',
                border: 1, borderColor: 'border.main',
                borderRadius: '16px',
                overflow: 'hidden'
            }}>
                <Box component="img" key={banner.id}
                    src={banner.image || '/ever-shop.svg'}
                    alt={[banner.title, banner.subtitle].filter(Boolean).join('. ') || t("Featured collection")}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    onError={(event) => {
                        if (event.currentTarget.getAttribute('src') !== '/ever-shop.svg') {
                            event.currentTarget.src = '/ever-shop.svg';
                        }
                    }}
                    sx={{
                        display: 'block', width: '100%', height: 'auto',
                        objectFit: 'contain', bgcolor: 'background.paper'
                    }}
                />
            </Box>
            <Box aria-live="polite" aria-atomic="true" sx={{ position: 'absolute', width: '1px', height: '1px',
                overflow: 'hidden', clipPath: 'inset(50%)' }}>
                {t('Banner {number} of {count}: {name}', { number: index + 1, count: banners.length, name: banner.title })}
            </Box>

            {banners.length > 1 && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1 }}>
                    <IconButton aria-label={t("Previous banner")} color="primary" onClick={() => changeBanner(-1)}>
                        <ArrowBackIosNewIcon fontSize="small" sx={{ transform: theme => theme.direction === 'rtl' ? 'scaleX(-1)' : undefined }} />
                    </IconButton>
                    {banners.map((item, position) => (
                        <IconButton key={item.id}
                            aria-label={t('Show banner {number}', { number: position + 1 })}
                            aria-current={position === index ? 'true' : undefined}
                            onClick={() => setActiveIndex(position)}
                            sx={{ width: 40, height: 40 }}>
                            <Box component="span" sx={{
                                width: 8, height: 8, borderRadius: '50%',
                                bgcolor: position === index ? 'primary.main' : 'secondary.main'
                            }} />
                        </IconButton>
                    ))}
                    <IconButton aria-label={t("Next banner")} color="primary" onClick={() => changeBanner(1)}>
                        <ArrowForwardIosIcon fontSize="small" sx={{ transform: theme => theme.direction === 'rtl' ? 'scaleX(-1)' : undefined }} />
                    </IconButton>
                </Box>
            )}
        </Box>
    );
}
