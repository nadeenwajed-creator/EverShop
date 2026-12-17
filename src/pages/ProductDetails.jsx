import { useState } from 'react';
import { useParams, Link } from 'react-router';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';

import { useProduct } from '../hooks/useProduct';
import { useAddToCart } from '../hooks/useCartMutations';

export default function ProductDetails() {

    const { id } = useParams();

    const { data: product, isPending, isError } =
        useProduct(id);

    if (isPending) {
        return (
            <Box sx={{ textAlign: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !product) {
        return (
            <Container sx={{ py: 4 }}>
                <Alert severity="error">
                    Failed to load product details.
                </Alert>
            </Container>
        );
    }

    return (
        <ProductContent key={id} product={product} productId={id} />
    );
}

function ProductContent({ product, productId }) {

    const { addToCart, isCartPending, isPending: isAdding } = useAddToCart();

    const [selectedImage, setSelectedImage] =
        useState(product.image || product.subImages[0] || '');

    const [requestedQuantity, setQuantity] = useState(1);
    const quantity = Math.min(requestedQuantity, product.quantity);

    const images = [...new Set([
        product.image,
        ...product.subImages
    ].filter(Boolean))];

    const reviews = product.reviews || [];

    const inStock = product.quantity > 0;

    const hasDiscount =
        product.discount > 0 && product.finalPrice != null;

    return (

        <Container maxWidth="lg" sx={{ py: 4 }}>

            <Button component={Link} to="/shop"
                sx={{ mb: 3 }}>
                ← Back to Shop
            </Button>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr'
                },
                gap: 3,
                alignItems: 'start',
                '& > *': { minWidth: 0 }
            }}>

                {/* Product Gallery */}

                <Box>

                    <Box sx={{
                        bgcolor: 'background.paper',
                        border: '1px solid #D9D2C5',
                        borderRadius: '16px',
                        height: { xs: 280, md: 400 },
                        p: 3,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>

                        {selectedImage ? (
                            <Box
                                component="img"
                                src={selectedImage}
                                alt={product.name}
                                onError={(event) => {
                                    if (event.currentTarget.getAttribute('src') !== '/image-placeholder.svg') {
                                        event.currentTarget.src = '/image-placeholder.svg';
                                    }
                                }}
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain'
                                }}
                            />
                        ) : (
                            <Typography color="text.secondary">
                                No image available
                            </Typography>
                        )}

                    </Box>

                    <Box sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1.5,
                        mt: 2
                    }}>

                        {images.map((image, index) => (

                            <Box
                                component="button"
                                type="button"
                                key={index}
                                aria-label={`View image ${index + 1}`}
                                onClick={() => setSelectedImage(image)}
                                sx={{
                                    width: 72,
                                    height: 72,
                                    p: 1,
                                    cursor: 'pointer',
                                    bgcolor: 'background.paper',
                                    borderRadius: '8px',
                                    border: selectedImage === image
                                        ? '2px solid #0D5556'
                                        : '1px solid #D9D2C5'
                                }}
                            >

                                <Box
                                    component="img"
                                    src={image}
                                    alt={`${product.name} ${index + 1}`}
                                    onError={(event) => {
                                        if (event.currentTarget.getAttribute('src') !== '/image-placeholder.svg') {
                                            event.currentTarget.src = '/image-placeholder.svg';
                                        }
                                    }}
                                    sx={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain'
                                    }}
                                />

                            </Box>

                        ))}

                    </Box>

                </Box>

                {/* Product Information */}

                <Box sx={{
                    bgcolor: 'background.paper',
                    border: '1px solid #D9D2C5',
                    borderRadius: '16px',
                    p: { xs: 2.5, md: 4 },
                    overflowWrap: 'anywhere'
                }}>

                    <Typography variant="h4" sx={{
                        fontSize: { xs: 24, md: 30 },
                        fontWeight: 700,
                        overflowWrap: 'anywhere',
                        mb: 2
                    }}>
                        {product.name}
                    </Typography>

                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flexWrap: 'wrap',
                        mb: 2
                    }}>

                        <Rating
                            value={Number(product.rate ?? 0)}
                            precision={0.5}
                            readOnly
                        />

                        <Typography variant="body2"
                            color="text.secondary">
                            ({reviews.length} reviews)
                        </Typography>

                    </Box>

                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        mb: 2
                    }}>

                        <Typography variant="h5"
                            color="primary" fontWeight={700}>

                            ₪{Number(
                                product.finalPrice ?? product.price
                            ).toFixed(2)}

                        </Typography>

                        {hasDiscount && (
                            <>
                                <Typography sx={{
                                    textDecoration: 'line-through',
                                    color: 'text.secondary'
                                }}>
                                    ₪{Number(product.price).toFixed(2)}
                                </Typography>

                                <Chip
                                    label={`-${product.discount}%`}
                                    color="success"
                                    size="small"
                                />
                            </>
                        )}

                    </Box>

                    <Chip
                        label={inStock
                            ? `In Stock — ${product.quantity} available`
                            : 'Out of Stock'}
                        color={inStock ? 'success' : 'error'}
                        size="small"
                    />

                    <Divider sx={{ my: 3 }} />

                    <Typography variant="h6" sx={{ mb: 1 }}>
                        Description
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.8, overflowWrap: 'anywhere' }}
                    >
                        {product.description}
                    </Typography>

                    <Divider sx={{ my: 3 }} />

                    <Typography fontWeight={600}>
                        Quantity
                    </Typography>

                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        my: 2
                    }}>

                        <Button
                            variant="outlined"
                            disabled={!inStock || quantity <= 1}
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                            −
                        </Button>

                        <Typography>
                            {inStock ? quantity : 0}
                        </Typography>

                        <Button
                            variant="outlined"
                            disabled={!inStock ||
                                quantity >= product.quantity}
                            onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                        >
                            +
                        </Button>

                    </Box>

                    <Button
                        variant="contained"
                        fullWidth
                        disabled={!inStock || isCartPending}
                        onClick={() => addToCart(productId, quantity, product.quantity)}
                        disableElevation
                    >
                        {inStock ? isAdding ? 'Adding...' : 'Add to Cart' : 'Out of Stock'}
                    </Button>

                </Box>

            </Box>

            {/* Customer Reviews */}

            <Box sx={{
                bgcolor: 'background.paper',
                border: '1px solid #D9D2C5',
                borderRadius: '16px',
                mt: 4,
                p: { xs: 2.5, md: 4 }
            }}>

                <Typography variant="h5" sx={{ mb: 3 }}>
                    Customer Reviews ({reviews.length})
                </Typography>

                {reviews.length === 0 ? (

                    <Alert severity="info">
                        No reviews yet.
                    </Alert>

                ) : (

                    reviews.map((review, index) => (

                        <Box key={index} sx={{ mb: 2 }}>

                            <Typography fontWeight={600}>
                                {review.userName}
                            </Typography>

                            <Rating
                                value={Number(review.rating)}
                                size="small"
                                precision={0.5}
                                readOnly
                            />

                            <Typography variant="caption"
                                color="text.secondary"
                                sx={{ display: 'block' }}>
                                {review.createdAt?.slice(0, 10)}
                            </Typography>

                            <Typography sx={{ my: 1, overflowWrap: 'anywhere' }}>
                                {review.comment}
                            </Typography>

                            <Divider />

                        </Box>

                    ))

                )}

            </Box>

        </Container>
    );
}
