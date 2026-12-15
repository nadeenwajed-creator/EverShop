import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import CategoryItem from '../../components/Categories/CategoryItem';
import { useHome } from '../../hooks/useHome';
import BannerSlider from './BannerSlider';
import HomeProductSection from './HomeProductSection';

export default function Home() {
    const { data: home, isPending, isError, refetch, isFetching } = useHome();
    const { hash } = useLocation();
    const [visibleSections, setVisibleSections] = useState(4);

    useEffect(() => {
        if (!home || hash !== '#categories') return;
        const frame = requestAnimationFrame(() => {
            document.getElementById('categories')?.scrollIntoView({ block: 'start' });
        });
        return () => cancelAnimationFrame(frame);
    }, [home, hash]);

    if (isPending) {
        return (
            <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
                <CircularProgress aria-label="Loading Home" />
                <Typography sx={{ mt: 2 }}>Loading your shop...</Typography>
            </Container>
        );
    }

    if (isError || !home) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="error" action={
                    <Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>
                }>
                    Unable to load the Home page. Please try again.
                </Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, md: 5 } }}>
                <BannerSlider banners={home.banners} />

                <Box component="section" id="categories" aria-label="Shop by Category"
                    sx={{ scrollMarginTop: { xs: 72, sm: 80 } }}>
                    <Typography component="h2" variant="h5" fontWeight={600} sx={{ mb: 1 }}>
                        Shop by Category
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Explore our product categories.
                    </Typography>
                    {home.categories.length === 0 ? (
                        <Alert severity="info">No categories available.</Alert>
                    ) : (
                        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: {
                            xs: 'repeat(2, minmax(0, 1fr))',
                            sm: 'repeat(3, minmax(0, 1fr))',
                            md: 'repeat(4, minmax(0, 1fr))'
                        } }}>
                            {home.categories.map(category => <CategoryItem key={category.id} category={category} />)}
                        </Box>
                    )}
                </Box>

                <HomeProductSection title="Today's Deals" products={home.deals} />
                <HomeProductSection title="New Arrivals" products={home.newArrivals} />
                <HomeProductSection title="Best Sellers" products={home.bestSellers} />
                <HomeProductSection title="Top Rated" products={home.topRated} />

                {home.categorySections.slice(0, visibleSections).map(section => (
                    <HomeProductSection key={section.categoryId} title={section.categoryName}
                        products={section.products} categoryId={section.categoryId}
                        categoryImage={section.categoryImage} />
                ))}
                {home.categorySections.length === 0 && (
                    <Alert severity="info">No category collections available.</Alert>
                )}
                {visibleSections < home.categorySections.length && (
                    <Box sx={{ textAlign: 'center' }}>
                        <Button variant="outlined" onClick={() => setVisibleSections(count => count + 4)}>
                            Show more collections
                        </Button>
                    </Box>
                )}
            </Box>

        </Container>
    );
}
