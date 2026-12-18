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
import TextField from '@mui/material/TextField';
import FormHelperText from '@mui/material/FormHelperText';

import { useProduct } from '../hooks/useProduct';
import { useAddToCart } from '../hooks/useCartMutations';
import { useAddReview } from '../hooks/useAddReview';
import { useAuthStore } from '../stores/useAuthStore';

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

    const sessionId = useAuthStore(state => state.sessionId);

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
                        border: 1, borderColor: 'border.main',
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
                                    border: selectedImage === image ? 2 : 1,
                                    borderColor: selectedImage === image ? 'primary.main' : 'border.main'
                                }}
                            >

                                <Box
                                    component="img"
                                    src={image}
                                    alt={`${product.name} ${index + 1}`}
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

                            </Box>

                        ))}

                    </Box>

                </Box>

                {/* Product Information */}

                <Box sx={{
                    bgcolor: 'background.paper',
                    border: 1, borderColor: 'border.main',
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
                border: 1, borderColor: 'border.main',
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

                <Divider sx={{ my: 3 }} />
                <ReviewForm key={sessionId} productId={productId} />

            </Box>

        </Container>
    );
}

function ReviewForm({ productId }) {
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const review = useAddReview(productId);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [errors, setErrors] = useState({});

    const onSubmit = async event => {
        event.preventDefault();
        if (review.isPending) return;
        review.reset();
        const errors = {};
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose a rating from 1 to 5.';
        if (!comment.trim()) errors.comment = 'Enter a comment.';
        setErrors(errors);
        if (Object.keys(errors).length) return;
        try {
            await review.mutateAsync({ Rating: rating, Comment: comment.trim() });
            setRating(0);
            setComment('');
            review.reset();
        } catch {
            return;
        }
    };

    if (!isAuthenticated) return <Alert severity="info" action={
        <Button component={Link} to="/login" color="inherit" size="small">Sign In</Button>
    }>Sign in to add a review.</Alert>;

    return (
        <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 640 }}>
            <Typography variant="h6">Add a Review</Typography>
            <Typography variant="body2" color="text.secondary">
                Reviews are available to eligible customers. The store checks purchase and order approval requirements.
            </Typography>
            {review.errorMessage && <Alert severity="error" sx={{ overflowWrap: 'anywhere' }}>{review.errorMessage}</Alert>}
            <Box>
                <Typography id="review-rating-label" sx={{ mb: 0.5 }}>Your Rating</Typography>
                <Rating name="review-rating" aria-labelledby="review-rating-label" value={rating} precision={1} max={5}
                    disabled={review.isPending} onChange={(_event, value) => setRating(value)} />
                {errors.rating && <FormHelperText error>{errors.rating}</FormHelperText>}
            </Box>
            <TextField label="Comment" value={comment} onChange={event => setComment(event.target.value)}
                fullWidth multiline minRows={3} disabled={review.isPending}
                error={!!errors.comment} helperText={errors.comment} />
            <Button type="submit" variant="contained" disableElevation disabled={review.isPending} sx={{ alignSelf: 'flex-start' }}>
                {review.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
        </Box>
    );
}
