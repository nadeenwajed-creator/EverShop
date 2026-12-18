import { useTranslation } from '../../stores/useLanguageStore';
import { Link } from 'react-router';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

export default function Footer() {
    const t = useTranslation();
    const linkStyles = {
        display: 'block', color: 'inherit', textDecoration: 'none',
        fontSize: { xs: 13, sm: 14, md: 16 }, lineHeight: 1.9,
        '&:hover': { textDecoration: 'underline' }
    };

    return (
        <Box
            component="footer"
            sx={{
                bgcolor: 'brand.main',
                color: 'white',
                py: { xs: 3, md: 5 }
            }}
        >
            <Container maxWidth="lg">

                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'minmax(0, 1fr) minmax(0, 3fr)'
                    },
                    gap: { xs: 3, md: 4 }
                }}>

                    <Box>
                        <Typography variant="h6"
                            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box component="img" src="/ever-shop.svg" alt="" aria-hidden="true"
                                sx={{ width: { xs: 24, sm: 28 }, height: { xs: 24, sm: 28 }, flexShrink: 0 }} />
                            EverShop
                        </Typography>

                        <Typography variant="body2" sx={{ mt: { xs: 1, md: 2 }, fontSize: { xs: 13, sm: 14 } }}>{t("Discover. Shop. Enjoy.")}</Typography>
                    </Box>

                    <Box sx={{ display: 'grid', gap: { xs: 2, md: 4 },
                        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' },
                        '@media (max-width: 279.95px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
                        '& h6': { fontSize: { xs: 14, sm: 16, md: 20 }, fontWeight: 600, mb: 0.5 } }}>
                      <Box>
                        <Typography variant="h6">{t("Shopping")}</Typography>
                        <Typography component={Link} to="/shop"
                            sx={linkStyles}>{t("All Products")}</Typography>
                        <Typography component={Link} to="/#categories"
                            sx={linkStyles}>{t("Categories")}</Typography>
                      </Box>

                    <Box>
                        <Typography variant="h6">{t("Account")}</Typography>
                        <Typography component={Link} to="/login"
                            sx={linkStyles}>{t("Sign In")}</Typography>
                        <Typography component={Link} to="/register"
                            sx={linkStyles}>{t("Create Account")}</Typography>
                        <Typography sx={linkStyles}>{t("My Orders")}</Typography>
                    </Box>

                    <Box>
                        <Typography variant="h6">{t("Support")}</Typography>
                        <Typography sx={linkStyles}>{t("Customer Support")}</Typography>
                    </Box>
                    </Box>

                </Box>

                <Typography
                    variant="body2"
                    sx={{
                        mt: { xs: 3, md: 4 },
                        fontSize: { xs: 12, sm: 14 },
                        pt: 2,
                        borderTop: '1px solid #ffffff40'
                    }}
                >{t("© 2026 EverShop. All rights reserved.")}</Typography>

            </Container>
        </Box>
    );
}
