import { useTranslation } from '../../stores/useLanguageStore';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import { Link } from 'react-router';
import { useAddToCart } from '../../hooks/useCartMutations';

export default function ProductCard({ product }) {
    const t = useTranslation();

    const { addToCart, isCartPending, isPending: isAdding } = useAddToCart();
    const stockValue = product.quantity;
    const stock = (typeof stockValue === 'number'
        || (typeof stockValue === 'string' && stockValue.trim() !== ''))
        && Number.isFinite(Number(stockValue)) ? Number(stockValue) : undefined;
    const outOfStock = stock !== undefined && stock <= 0;

    const hasDiscount =
        product.discount > 0 && product.finalPrice != null;

    return (
        <Card
            variant="outlined"
            sx={{
                height: '100%',
                minWidth: 0,
                overflowWrap: 'anywhere',
                borderRadius: '16px',
                borderColor: 'border.main',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                '@media (hover: hover) and (prefers-reduced-motion: no-preference)': {
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 6, zIndex: 1 }
                },
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
            }}
        >

            <Box component={Link} to={`/products/${product.id}`}
              sx={{ display: 'block',
                    position: 'relative',
                    bgcolor: 'background.paper',
                    height: { xs: 110, sm: 160, md: 180 },
                    p: { xs: 1, sm: 2 }
                 }}
            >

                {product.image ? (
                    <CardMedia
                        component="img"
                        image={product.image}
                        alt={product.name}
                        onError={(event) => {
                            if (event.currentTarget.getAttribute('src') !== '/ever-shop.svg') {
                                event.currentTarget.src = '/ever-shop.svg';
                            }
                        }}
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                        }}
                    />
                ) : (
                    <Box sx={{
                        height: '100%',
                        display: 'grid',
                        placeItems: 'center'
                    }}>
                        <Typography color="text.secondary">{t("No image")}</Typography>
                    </Box>
                )}

                {hasDiscount && (
                    <Chip
                        label={`-${product.discount}%`}
                        color="success"
                        size="small"
                        sx={{
                            position: 'absolute',
                            top: { xs: 6, sm: 10 },
                            right: { xs: 6, sm: 10 },
                            height: { xs: 20, sm: 24 },
                            fontSize: { xs: 11, sm: 13 }
                        }}
                    />
                )}

            </Box>

            <CardContent sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: { xs: 0.75, sm: 1 },
                p: { xs: 1.25, sm: 2 },
                '&:last-child': { pb: { xs: 1.25, sm: 3 } }
            }}>

                <Typography component={Link} to={`/products/${product.id}`}
                 variant="subtitle1"
                  fontWeight={600}
                 sx={{
                 color: 'text.primary',
                 fontSize: { xs: 13, sm: 16 },
                 lineHeight: { xs: 1.4, sm: 1.75 },
                 overflowWrap: 'anywhere',
                 textDecoration: 'none',
                 '&:hover': {
                  color: 'primary.main'
                          }
                 }}
                >
                   {product.name}
                </Typography>

                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: { xs: 0.5, sm: 1 }
                }}>

                    <Rating
                        value={Number(
                            product.rate ?? product.Rating ?? 0
                        )}
                        precision={0.5}
                        size="small"
                        readOnly
                        sx={{ fontSize: { xs: 16, sm: 18 } }}
                    />

                    {product.reviewsCount != null && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                        >
                            ({product.reviewsCount})
                        </Typography>
                    )}

                </Box>

                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    mt: 'auto'
                }}>

                    <Typography
                        variant="h6"
                        color="primary"
                        sx={{ fontSize: { xs: 16, sm: 20 } }}
                    >
                        ₪{Number(
                            product.finalPrice ?? product.price
                        ).toFixed(2)}
                    </Typography>

                    {hasDiscount && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                textDecoration: 'line-through'
                            }}
                        >
                            ₪{Number(product.price).toFixed(2)}
                        </Typography>
                    )}

                </Box>

                <Button
                    variant="contained"
                    fullWidth
                    disabled={outOfStock || isCartPending}
                    onClick={() => addToCart(product.id, 1, stock)}
                    disableElevation
                    sx={{ mt: 1, minWidth: 0, px: { xs: 0.5, sm: 2 }, fontSize: { xs: 12, sm: 14 } }}
                >
                    {outOfStock ? t("Out of Stock") : isAdding ? t("Adding...") : t("Add to Cart")}
                </Button>

            </CardContent>

        </Card>
    );
}
