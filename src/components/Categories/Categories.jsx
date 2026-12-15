import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

import { useCategories } from '../../hooks/useCategories';
import CategoryItem from './CategoryItem';

export default function Categories() {

    const {
        data,
        isPending,
        isError
    } = useCategories();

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
                Failed to load categories.
            </Alert>
        );
    }

    if (!Array.isArray(data) || data.length === 0) {
        return (
            <Alert severity="info">
                No categories available.
            </Alert>
        );
    }

    return (
        <Box sx={{ py: 4 }}>

            <Typography
                variant="h5"
                component="h2"
                sx={{ mb: 1 }}
            >
                Shop by Category
            </Typography>

            <Typography
                color="text.secondary"
                variant="body2"
                sx={{ mb: 3 }}
            >
                Explore our product categories.
            </Typography>

            <Box sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: {
                    xs: 'repeat(2, 1fr)',
                    sm: 'repeat(3, 1fr)',
                    md: 'repeat(4, 1fr)'
                }
            }}>

                {data.map((category) => (
                    <CategoryItem
                        key={category.id}
                        category={category}
                    />
                ))}

            </Box>

        </Box>
    );
}