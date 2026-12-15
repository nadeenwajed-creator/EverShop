import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';

export default function ProductCard({ product }) {

    const hasDiscount =
        product.discount > 0 && product.finalPrice != null;

    return (
        <Card
            variant="outlined"
            sx={{
                height: '100%',
                borderRadius: '16px',
                borderColor: '#D9D2C5',
                display: 'flex',
                flexDirection: 'column'
            }}
        >

            <Box sx={{
                position: 'relative',
                bgcolor: 'background.default',
                height: { xs: 130, sm: 160, md: 180 },
                p: 2
            }}>

                {product.image ? (
                    <CardMedia
                        component="img"
                        image={product.image}
                        alt={product.name}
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
                        <Typography color="text.secondary">
                            No image
                        </Typography>
                    </Box>
                )}

                {hasDiscount && (
                    <Chip
                        label={`-${product.discount}%`}
                        color="success"
                        size="small"
                        sx={{
                            position: 'absolute',
                            top: 10,
                            right: 10
                        }}
                    />
                )}

            </Box>

            <CardContent sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 1
            }}>

                <Typography
                    variant="subtitle1"
                    fontWeight={600}
                >
                    {product.name}
                </Typography>

                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1
                }}>

                    <Rating
                        value={Number(
                            product.rate ?? product.Rating ?? 0
                        )}
                        precision={0.5}
                        size="small"
                        readOnly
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
                    disabled
                    disableElevation
                    sx={{ mt: 1 }}
                >
                    Add to Cart
                </Button>

            </CardContent>

        </Card>
    );
}