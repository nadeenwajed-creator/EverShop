import { useTranslation } from '../stores/useLanguageStore';
import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useIsMutating } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import { useAuthStore } from '../stores/useAuthStore';
import { useCart } from '../hooks/useCart';
import { useCheckout, getCheckoutCartSignature } from '../hooks/useCheckout';
import { getCartError } from '../hooks/cartHelpers';
import { checkoutSchema } from '../schemas/checkoutSchema';
import CartItem from '../components/Cart/CartItem';
import CartSummary from '../components/Cart/CartSummary';

function getStripeCheckoutUrl(value) {
    if (typeof value !== 'string') return '';
    try {
        const url = new URL(value);
        if (url.protocol === 'https:' && url.hostname === 'checkout.stripe.com'
            && !url.port && !url.username && !url.password) return url.href;
    } catch {
        return '';
    }
    return '';
}

export default function Checkout() {
    const t = useTranslation();
    const [redirectError, setRedirectError] = useState('');
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const sessionId = useAuthStore(state => state.sessionId);
    const { data: cart, isPending, isError, error, isFetching, refetch } = useCart();
    const checkout = useCheckout();
    const busy = useIsMutating({ mutationKey: ['Cart'] }) > 0;
    const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(checkoutSchema),
        mode: 'onBlur',
        defaultValues: { PaymentMethod: '' }
    });

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    const disabled = checkout.isLocked || busy || isSubmitting || isFetching;
    const onSubmit = async values => {
        if (disabled || !cart?.items.length) return;
        setRedirectError('');
        let data;
        try {
            data = await checkout.mutateAsync({ ...values, cartSignature: getCheckoutCartSignature(cart) });
        } catch {
            return;
        }
        if (useAuthStore.getState().sessionId !== sessionId) return;
        const paymentUrl = getStripeCheckoutUrl(data?.url);
        if (!paymentUrl) {
            setRedirectError('Your checkout request was submitted, but a valid Stripe payment link was not returned. Payment has not been confirmed. Check My Orders or contact the store before submitting again.');
            return;
        }
        window.location.assign(paymentUrl);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                <Typography variant="h4" fontWeight={700} sx={{ fontSize: { xs: 26, md: 34 } }}>{t("Checkout")}</Typography>
                <Button component={Link} to="/cart" variant="outlined" disabled={busy}>{t("Back to Cart")}</Button>
            </Box>
            {checkout.successMessage && (
                <Alert severity="success" sx={{ mb: 2, '& .MuiAlert-message': { minWidth: 0 } }}>
                    {t(checkout.successMessage)}
                    <Button component={Link} to="/profile?section=orders" size="small" sx={{ display: 'flex', mt: 1 }}>{t("View My Orders")}</Button>
                </Alert>
            )}
            {checkout.outcomeMessage && (
                <Alert severity="warning" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                    <AlertTitle>{t("Order and payment status unconfirmed")}</AlertTitle>
                    {t(checkout.outcomeMessage)}
                </Alert>
            )}
            {redirectError && <Alert severity="warning" sx={{ mb: 2 }}>{t(redirectError)}</Alert>}
            {checkout.errorMessage && (
                <Alert severity="error" sx={{ mb: 2, overflowWrap: 'anywhere' }}>{t(checkout.errorMessage)}</Alert>
            )}
            {isPending ? (
                <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress aria-label={t("Loading checkout")} /></Box>
            ) : isError ? (
                <Alert severity="error" sx={{ overflowWrap: 'anywhere' }} action={
                    <Button color="inherit" size="small" disabled={isFetching || busy} onClick={() => refetch()}>{t("Retry")}</Button>
                }>{t(getCartError(error))}</Alert>
            ) : cart.items.length === 0 ? (
                <Box sx={{ textAlign: 'center', bgcolor: 'background.paper', borderRadius: '16px', border: 1, borderColor: 'border.main', p: { xs: 3, md: 6 } }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>{t("Your cart is empty.")}</Typography>
                    <Button component={Link} to="/shop" variant="contained" disableElevation>{t("Continue Shopping")}</Button>
                </Box>
            ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
                    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{
                        bgcolor: 'background.paper', border: 1, borderColor: 'border.main', borderRadius: '16px',
                        p: { xs: 2, md: 3 }, minWidth: 0
                    }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>{t("Review Your Items")}</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {cart.items.map(item => <CartItem key={item.productId} item={item} readOnly />)}
                        </Box>
                        <Divider sx={{ my: 3 }} />
                        <Controller name="PaymentMethod" control={control} render={({ field }) => (
                            <FormControl error={!!errors.PaymentMethod} disabled={disabled}>
                                <FormLabel id="checkout-payment-label">{t("Payment Method")}</FormLabel>
                                <RadioGroup {...field} aria-labelledby="checkout-payment-label">
                                    <FormControlLabel value="Visa" control={<Radio />} label={t("Visa")} />
                                </RadioGroup>
                                {errors.PaymentMethod && <FormHelperText>{errors.PaymentMethod.message}</FormHelperText>}
                            </FormControl>
                        )} />
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>{t("Review your items and payment method before submitting. No card details are collected on this page.")}</Typography>
                        <Button type="submit" variant="contained" fullWidth disableElevation disabled={disabled}
                            sx={{ py: 1.2 }}>
                            {checkout.isPending ? t("Submitting...") : checkout.successMessage ? t("Submitted") : t("Place Order")}
                        </Button>
                    </Box>
                    <CartSummary totals={cart} showCheckoutButton={false} />
                </Box>
            )}
        </Container>
    );
}
