import { Link } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import { useRemoveCartItem, useUpdateCartItem } from '../../hooks/useCartMutations';

export default function CartItem({ item, disabled, readOnly = false }) {
    const updateItem = useUpdateCartItem();
    const removeItem = useRemoveCartItem();
    const hasDiscount = item.discount > 0;

    const changeQuantity = count => {
        if (disabled || !Number.isSafeInteger(count) || count < 1) return;
        updateItem.mutate({ productId: item.productId, count });
    };

    return (
        <Box sx={{
            display: 'grid', gridTemplateColumns: { xs: '64px minmax(0, 1fr)', sm: `${readOnly ? 64 : 96}px minmax(0, 1fr)` },
            gap: { xs: 1.5, sm: 2 }, p: readOnly ? 0 : { xs: 2, sm: 2.5 }, minWidth: 0,
            bgcolor: 'background.paper', border: readOnly ? 0 : 1, borderColor: 'border.main', borderRadius: readOnly ? 0 : '16px'
        }}>
            <Box component={Link} to={`/products/${item.productId}`} sx={{ alignSelf: 'start' }}>
                <Box component="img" src={item.productImage || '/ever-shop.svg'} alt={item.productName}
                    onError={event => {
                        if (event.currentTarget.getAttribute('src') !== '/ever-shop.svg') {
                            event.currentTarget.src = '/ever-shop.svg';
                        }
                    }}
                    sx={{ display: 'block', width: '100%', height: { xs: 64, sm: readOnly ? 64 : 96 }, objectFit: 'contain' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
                <Typography component={Link} to={`/products/${item.productId}`} fontWeight={600}
                    sx={{ color: 'text.primary', textDecoration: 'none', overflowWrap: 'anywhere', '&:hover': { color: 'primary.main' } }}>
                    {item.productName}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    <Typography color="primary" fontWeight={600}>{'\u20aa'}{item.finalPrice.toFixed(2)}</Typography>
                    {hasDiscount && (
                        <>
                            <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                                {'\u20aa'}{item.price.toFixed(2)}
                            </Typography>
                            <Chip label={`-${item.discount}%`} color="success" size="small" />
                        </>
                    )}
                    <Typography variant="caption" color="text.secondary">each</Typography>
                </Box>
            </Box>
            <Box sx={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                {readOnly ? <Typography variant="body2">Quantity: {item.count}</Typography> : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button variant="outlined" size="small" aria-label={`Decrease quantity of ${item.productName}`}
                        disabled={disabled || item.count <= 1} onClick={() => changeQuantity(item.count - 1)}
                        sx={{ minWidth: 36 }}>{'\u2212'}</Button>
                    <Typography aria-label={`Quantity of ${item.productName}`} sx={{ minWidth: 24, textAlign: 'center' }}>{item.count}</Typography>
                    <Button variant="outlined" size="small" aria-label={`Increase quantity of ${item.productName}`}
                        disabled={disabled || item.count >= Number.MAX_SAFE_INTEGER} onClick={() => changeQuantity(item.count + 1)}
                        sx={{ minWidth: 36 }}>+</Button>
                </Box>
                )}
                <Typography fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
                    Item total: {'\u20aa'}{item.totalPrice.toFixed(2)}
                </Typography>
                {!readOnly && <Button color="error" size="small" disabled={disabled}
                    aria-label={`Remove ${item.productName} from cart`}
                    onClick={() => { if (!disabled) removeItem.mutate({ productId: item.productId }); }}>
                    {removeItem.isPending ? 'Removing...' : 'Remove'}
                </Button>}
            </Box>
        </Box>
    );
}
