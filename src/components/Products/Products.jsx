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

    const { data, isPending, isError } =
        useProducts(categoryId, filters);

    if (isPending) {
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
            <Alert severity="error">
                Failed to load products.
            </Alert>
        );
    }

    const products = data?.data;

    if (!Array.isArray(products)) {
        return (
            <Alert severity="error">
                Unexpected products response.
            </Alert>
        );
    }

    const totalCount = data.totalCount;
    const page = data.page;
    const limit = data.limit;

    const totalPages = Math.ceil(totalCount / limit);

    return (
        <Box sx={{ py: 3 }}>

            <Typography
                variant="h5"
                component="h2"
                sx={{ mb: 1, fontWeight: 600 }}
            >
                {title}
            </Typography>

            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 3 }}
            >
                Showing {products.length} of {totalCount} products
            </Typography>

            {products.length === 0 ? (

                <Alert severity="info">
                    No products found.
                </Alert>

            ) : (

                <Box sx={{
                    display: 'grid',
                    gap: 2,
                    gridTemplateColumns: {
                        xs: 'repeat(2, minmax(0, 1fr))',
                        sm: 'repeat(2, minmax(0, 1fr))',
                        md: onPageChange
                            ? 'repeat(3, minmax(0, 1fr))'
                            : 'repeat(4, minmax(0, 1fr))'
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
                            onPageChange(value)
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