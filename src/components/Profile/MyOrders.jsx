import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

function OrderStatus({ status }) {
    return <Chip label={status?.trim() || 'Not provided'} size="small" variant="outlined"
        color={status?.trim().toLowerCase() === 'pending' ? 'primary' : 'default'}
        sx={{ maxWidth: '100%', height: 'auto', minHeight: 24, '& .MuiChip-label': { whiteSpace: 'normal', py: 0.25 } }} />;
}

function orderDate(value) {
    const date = value ? new Date(value) : null;
    return date && Number.isFinite(date.getTime())
        ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date) : 'Date unavailable';
}

export default function MyOrders({ orders, onRetry, isFetching }) {
    if (!Array.isArray(orders)) return <Alert severity="error" sx={{ overflowWrap: 'anywhere' }} action={
        <Button color="inherit" disabled={isFetching} onClick={onRetry}>Retry</Button>
    }>Orders could not be read from your profile. Please try again.</Alert>;
    if (!orders.length) return <Typography color="text.secondary">You have no orders yet.</Typography>;
    return (
        <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Amounts are reported by the store. A missing payment status does not confirm payment completion.
            </Typography>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Table size="small" aria-label="My orders" sx={{ tableLayout: 'fixed', '& .MuiTableCell-root': { px: 1, py: 1.5, overflowWrap: 'anywhere' } }}>
                    <TableHead><TableRow>
                        {['Order ID', 'Date', 'Amount', 'Order Status', 'Payment Status'].map(label => <TableCell key={label} sx={{ fontWeight: 700 }}>{label}</TableCell>)}
                    </TableRow></TableHead>
                    <TableBody>{orders.map(order => <TableRow key={order.id}>
                        <TableCell component="th" scope="row">#{order.id}</TableCell>
                        <TableCell>{orderDate(order.orderDate)}</TableCell>
                        <TableCell>{'\u20aa'}{order.amountPaid.toFixed(2)}</TableCell>
                        <TableCell><OrderStatus status={order.status} /></TableCell>
                        <TableCell>{order.paymentStatus?.trim() || 'Not provided'}</TableCell>
                    </TableRow>)}</TableBody>
                </Table>
            </Box>
            <Box sx={{ display: { xs: 'grid', md: 'none' }, gap: 2 }}>
                {orders.map(order => <Box key={order.id} sx={{ p: 2, border: 1, borderColor: 'border.main', borderRadius: '12px', minWidth: 0, overflowWrap: 'anywhere' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Typography fontWeight={700}>Order #{order.id}</Typography>
                        <OrderStatus status={order.status} />
                    </Box>
                    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.5fr)', gap: 1, '& dd': { m: 0 } }}>
                        <Typography component="dt" variant="body2" color="text.secondary">Date</Typography>
                        <Typography component="dd" variant="body2">{orderDate(order.orderDate)}</Typography>
                        <Typography component="dt" variant="body2" color="text.secondary">Amount</Typography>
                        <Typography component="dd" variant="body2">{'\u20aa'}{order.amountPaid.toFixed(2)}</Typography>
                        <Typography component="dt" variant="body2" color="text.secondary">Payment Status</Typography>
                        <Typography component="dd" variant="body2">{order.paymentStatus?.trim() || 'Not provided'}</Typography>
                    </Box>
                </Box>)}
            </Box>
        </>
    );
}
