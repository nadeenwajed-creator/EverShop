import { Link } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import ProductCard from '../../components/Products/ProductCard';

export default function HomeProductSection({ title, products, categoryId, categoryImage }) {
    return (
        <Box component="section" aria-label={title} sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: 2, flexWrap: 'wrap', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                    {categoryImage && (
                        <Box component="img" src={categoryImage} alt="" loading="lazy"
                            onError={(event) => {
                                if (event.currentTarget.getAttribute('src') !== '/image-placeholder.svg') {
                                    event.currentTarget.src = '/image-placeholder.svg';
                                }
                            }}
                            sx={{ width: 40, height: 40, borderRadius: '8px', objectFit: 'contain',
                                bgcolor: 'background.paper', flexShrink: 0 }} />
                    )}
                    <Typography component="h2" variant="h5" fontWeight={600}
                        sx={{ overflowWrap: 'anywhere' }}>{title}</Typography>
                </Box>
                {categoryId != null && (
                    <Button component={Link} to={`/shop?categoryId=${encodeURIComponent(categoryId)}`}
                        size="small" aria-label={`View all ${title}`} sx={{ flexShrink: 0 }}>
                        View All
                    </Button>
                )}
            </Box>

            {products.length === 0 ? (
                <Alert severity="info">No products available in this collection.</Alert>
            ) : (
                <Box sx={{
                    display: 'grid', gap: { xs: 1, sm: 2 },
                    gridTemplateColumns: {
                        xs: 'repeat(2, minmax(0, 1fr))',
                        sm: 'repeat(3, minmax(0, 1fr))'
                    },
                    '@media (min-width: 1025px)': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
                    '@media (max-width: 279.95px)': { gridTemplateColumns: 'minmax(0, 1fr)' }
                }}>
                    {products.map(product => <ProductCard key={product.id} product={product} />)}
                </Box>
            )}
        </Box>
    );
}
