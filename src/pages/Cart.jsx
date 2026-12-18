import { useTranslation } from '../stores/useLanguageStore';
import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useIsMutating } from '@tanstack/react-query';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import { useAuthStore } from '../stores/useAuthStore';
import { useCart } from '../hooks/useCart';
import { useClearCart } from '../hooks/useCartMutations';
import { getCartError } from '../hooks/cartHelpers';
import CartSummary from '../components/Cart/CartSummary';
import CartItem from '../components/Cart/CartItem';

export default function Cart() {
    const t = useTranslation();
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const { data, isPending, isError, error, refetch, isFetching } = useCart();
    const clearCart = useClearCart();
    const busy = useIsMutating({ mutationKey: ['Cart'] }) > 0;
    const [confirmClear, setConfirmClear] = useState(false);

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    const empty = !isPending && !isError && data?.items.length === 0;

    const handleClear = () => {
        if (busy) return;
        clearCart.mutate(undefined, { onSuccess: () => setConfirmClear(false) });
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                <Typography variant="h4" fontWeight={700} sx={{ fontSize: { xs: 26, md: 34 } }}>{t("Shopping Cart")}</Typography>
                <Button component={Link} to="/shop" variant="outlined">{t("Continue Shopping")}</Button>
            </Box>
            {isPending ? (
                <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress aria-label={t("Loading cart")} /></Box>
            ) : isError ? (
                <Alert severity="error" sx={{ overflowWrap: 'anywhere' }} action={
                    <Button color="inherit" size="small" disabled={isFetching} onClick={() => refetch()}>{t("Retry")}</Button>
                }>{t(getCartError(error))}</Alert>
            ) : empty ? (
                <Box sx={{ textAlign: 'center', bgcolor: 'background.paper', borderRadius: '16px', border: 1, borderColor: 'border.main', p: { xs: 3, md: 6 } }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>{t("Your cart is empty.")}</Typography>
                    <Button component={Link} to="/shop" variant="contained" disableElevation>{t("Continue Shopping")}</Button>
                </Box>
            ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
                    <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
                            {data.items.map(item => (
                                <CartItem key={item.productId} item={item} disabled={busy || isFetching} />
                            ))}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <Button variant="outlined" disabled={isFetching || busy} onClick={() => refetch()}>{t("Reload Cart")}</Button>
                            <Button variant="outlined" color="error" disabled={busy || isFetching} onClick={() => setConfirmClear(true)}>{t("Clear Cart")}</Button>
                        </Box>
                    </Box>
                    <CartSummary totals={data} checkoutDisabled={busy || isFetching} />
                </Box>
            )}
            <Dialog open={confirmClear} onClose={() => { if (!busy) setConfirmClear(false); }}
                aria-labelledby="clear-cart-title" fullWidth maxWidth="xs">
                <DialogTitle id="clear-cart-title">{t("Clear your cart?")}</DialogTitle>
                <DialogContent><DialogContentText>{t("This will remove all products from your cart.")}</DialogContentText></DialogContent>
                <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Button disabled={busy} onClick={() => setConfirmClear(false)}>{t("Cancel")}</Button>
                    <Button color="error" variant="contained" disableElevation disabled={busy} onClick={handleClear}>
                        {busy ? t("Clearing...") : t("Clear Cart")}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
