import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

export default function Footer() {
    return (
        <Box
            component="footer"
            sx={{
                bgcolor: 'primary.main',
                color: 'white',
                py: 5
            }}
        >
            <Container maxWidth="lg">

                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(4, 1fr)'
                    },
                    gap: 4
                }}>

                    <Box>
                        <Typography variant="h6">
                            PhysioFit
                        </Typography>

                        <Typography variant="body2" sx={{ mt: 2 }}>
                            Move. Recover. Thrive.
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="h6">Shopping</Typography>
                        <Typography>All Products</Typography>
                        <Typography>Categories</Typography>
                    </Box>

                    <Box>
                        <Typography variant="h6">Account</Typography>
                        <Typography>Sign In</Typography>
                        <Typography>Create Account</Typography>
                        <Typography>My Orders</Typography>
                    </Box>

                    <Box>
                        <Typography variant="h6">Support</Typography>
                        <Typography>Customer Support</Typography>
                    </Box>

                </Box>

                <Typography
                    variant="body2"
                    sx={{
                        mt: 4,
                        pt: 2,
                        borderTop: '1px solid #ffffff40'
                    }}
                >
                    © 2026 PhysioFit. All rights reserved.
                </Typography>

            </Container>
        </Box>
    );
}