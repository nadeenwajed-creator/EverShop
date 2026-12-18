import { useTranslation } from '../../stores/useLanguageStore';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { Link } from 'react-router';

export default function CartSummary({ totals, showCheckoutButton = true, checkoutDisabled = false }) {
    const t = useTranslation();
    return (
        <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'border.main', borderRadius: '16px', p: { xs: 2, md: 3 }, minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>{t("Order Summary")}</Typography>
            {totals ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {[
                        [t("Subtotal"), totals.subTotal],
                        [t("Discount"), totals.totalDiscount]
                    ].map(([label, amount]) => (
                        <Box key={t(label)} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                            <Typography>{t(label)}</Typography>
                            <Typography>{'\u20aa'}{amount.toFixed(2)}</Typography>
                        </Box>
                    ))}
                    <Divider />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                        <Typography fontWeight={700}>{t("Total")}</Typography>
                        <Typography color="primary" fontWeight={700}>{'\u20aa'}{totals.cartTotal.toFixed(2)}</Typography>
                    </Box>
                </Box>
            ) : (
                <Typography variant="body2" color="text.secondary">{t("Cart totals are currently unavailable.")}</Typography>
            )}
            {showCheckoutButton && <Button component={Link} to="/checkout" variant="contained"
                disabled={checkoutDisabled || !totals?.items.length} fullWidth disableElevation sx={{ mt: 3, py: 1.2 }}>{t("Proceed to Checkout")}</Button>}
        </Box>
    );
}
