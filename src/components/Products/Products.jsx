import { useTranslation } from '../../stores/useLanguageStore';
import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Pagination from '@mui/material/Pagination';

import { useProducts } from '../../hooks/useProducts';
import ProductCard from './ProductCard';

export default function Products({
    categoryId,
    filters = {},
    title = 'All Products',
    onPageChange
}) {
    const t = useTranslation();

    const { data, isPending, isError } =
        useProducts(categoryId, filters);

    const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / data.limit)) : 1;
    const requestedPage = filters.page || 1;
    const previousPage = useRef(requestedPage);

    useEffect(() => {
        if (data && requestedPage > totalPages && onPageChange) {
            onPageChange(totalPages, { replace: true, scroll: true });
        }
    }, [data, requestedPage, totalPages, onPageChange]);

    useEffect(() => {
        // Scroll again after loading, when the product grid has its full height.
        if (data && !isPending && requestedPage <= totalPages
            && previousPage.current !== requestedPage) {
            document.getElementById('shop-products')?.scrollIntoView({ block: 'start' });
            previousPage.current = requestedPage;
        }
    }, [data, isPending, requestedPage, totalPages]);

    if (isPending || (!isError && data && requestedPage > totalPages && onPageChange)) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                py: 5
            }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Alert severity="error">{t("Failed to load products.")}</Alert>
        );
    }

    const products = data?.data;

    if (!Array.isArray(products)) {
        return (
            <Alert severity="error">{t("Unexpected products response.")}</Alert>
        );
    }

    const totalCount = data.totalCount;
    const page = data.page;

    return (
        <Box sx={{ py: 3, minWidth: 0 }}>

            <Typography
                variant="h5"
                component="h2"
                sx={{ mb: 1, fontWeight: 600 }}
            >
                {t(title)}
            </Typography>

            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 3 }}
            >{t('Showing {count} of {total} products', { count: products.length, total: totalCount })}</Typography>

            {products.length === 0 ? (

                <Alert severity="info">{t("No products found.")}</Alert>

            ) : (

                <Box sx={{
                    display: 'grid',
                    gap: { xs: 1, sm: 2 },
                    gridTemplateColumns: {
                        xs: 'repeat(2, minmax(0, 1fr))',
                        sm: 'repeat(3, minmax(0, 1fr))',
                        md: onPageChange
                            ? 'repeat(3, minmax(0, 1fr))'
                            : 'repeat(4, minmax(0, 1fr))'
                    },
                    '@media (max-width: 279.95px)': {
                        gridTemplateColumns: 'minmax(0, 1fr)'
                    }
                }}>

                    {products.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}

                </Box>

            )}

            {onPageChange && totalPages > 1 && (

                <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: 4
                }}>

                    <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(event, value) =>
                            onPageChange(value, { scroll: true })
                        }
                        color="primary"
                        shape="rounded"
                        siblingCount={0}
                    />

                </Box>

            )}

        </Box>
    );
}
