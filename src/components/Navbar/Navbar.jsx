import { useTranslation, useLanguageStore } from "../../stores/useLanguageStore";
import { useState } from 'react';
import { Link } from 'react-router';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useAuthStore } from '../../stores/useAuthStore';
import { useCart } from '../../hooks/useCart';
import { useThemeStore } from '../../stores/useThemeStore';

export default function Navbar() {
    const t = useTranslation();
    const language = useLanguageStore(state => state.language);
    const setLanguage = useLanguageStore(state => state.setLanguage);
    const mode = useThemeStore(state => state.mode);
    const toggleTheme = useThemeStore(state => state.toggleTheme);
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountAnchor, setAccountAnchor] = useState(null);
    const isMobile = useMediaQuery('(max-width:599.95px)');
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const logout = useAuthStore(state => state.logout);
    const { data: cart, isError: cartError } = useCart();
    const cartQuantity = isAuthenticated && !cartError
        ? cart?.items.reduce((sum, item) => sum + item.count, 0) ?? 0 : 0;

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        setAccountAnchor(null);
    };

    return (
        <AppBar
            position="sticky"
            sx={{
                bgcolor: 'background.paper',
                color: 'text.primary',
                boxShadow: 'none',
                borderBottom: 1, borderColor: 'border.main'
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between', gap: { xs: 0.5, sm: 1 }, px: { xs: 1, sm: 3 } }}>

                <IconButton color="primary" aria-label={t("Open navigation")} aria-expanded={menuOpen}
                    aria-controls={menuOpen ? 'mobile-navigation' : undefined}
                    onClick={() => setMenuOpen(true)} sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
                    <MenuIcon />
                </IconButton>

                <Typography variant="h6" color="primary" fontWeight={700}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, flexShrink: 0,
                        fontSize: { xs: 17, sm: 20 } }}>
                    <Box component="img" src="/ever-shop.svg" alt="" aria-hidden="true"
                        sx={{ width: { xs: 24, sm: 28 }, height: { xs: 24, sm: 28 }, flexShrink: 0 }} />
                    EverShop
                </Typography>

                <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: { sm: 0, md: 2 } }}>
                   <Button component={Link} to="/">{t("Home")} </Button>
                   <Button component={Link} to="/shop">{t("Shop")} </Button>
                    <Button component={Link} to="/#categories">{t("Categories")}</Button>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0, sm: 1 } }}>
                    <IconButton size="small" color="primary"
                        aria-label={language === 'en' ? t("Switch to Arabic") : t("Switch to English")}
                        title={language === 'en' ? t("Switch to Arabic") : t("Switch to English")}
                        onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                        sx={{ width: 28, height: 32, p: 0.5, fontSize: 11, fontWeight: 700 }}>
                        {language.toUpperCase()}
                    </IconButton>
                    <IconButton color="primary" size="small" onClick={toggleTheme}
                        aria-label={mode === 'light' ? t("Switch to dark mode") : t("Switch to light mode")}
                        title={mode === 'light' ? t("Switch to dark mode") : t("Switch to light mode")}>
                        {mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
                    </IconButton>
                    <IconButton component={Link} to="/cart" color="primary"
                        aria-label={t('Shopping cart, {count} items', { count: cartQuantity })}>
                        <Badge badgeContent={cartQuantity} color="primary">
                            <ShoppingBagOutlinedIcon />
                        </Badge>
                    </IconButton>

                    <IconButton color="primary" aria-label={t("My account")} aria-haspopup="menu"
                        aria-controls={accountAnchor ? 'account-menu' : undefined} aria-expanded={Boolean(accountAnchor)}
                        onClick={event => setAccountAnchor(event.currentTarget)}>
                        <PersonOutlineIcon />
                    </IconButton>

                    {!isAuthenticated && (
                        <Button component={Link} to="/login" variant="outlined" sx={{
                            display: { xs: 'none', sm: 'inline-flex' },
                            '@media (min-width:600px) and (max-width:699.95px)': { display: 'none' }
                        }}>{t("Sign In")}</Button>
                    )}
                </Box>

            </Toolbar>
            <Menu id="account-menu" anchorEl={accountAnchor} open={Boolean(accountAnchor)} onClose={() => setAccountAnchor(null)}>
                {isAuthenticated ? [
                    <MenuItem key="account" component={Link} to="/profile" onClick={() => setAccountAnchor(null)}>{t("My Account")}</MenuItem>,
                    <MenuItem key="orders" component={Link} to="/profile?section=orders" onClick={() => setAccountAnchor(null)}>{t("My Orders")}</MenuItem>,
                    <MenuItem key="logout" onClick={handleLogout}>{t("Logout")}</MenuItem>
                ] : [
                    <MenuItem key="login" component={Link} to="/login" onClick={() => setAccountAnchor(null)}>{t("Sign In")}</MenuItem>,
                    <MenuItem key="register" component={Link} to="/register" onClick={() => setAccountAnchor(null)}>{t("Create Account")}</MenuItem>
                ]}
            </Menu>
            <Drawer open={menuOpen && isMobile} onClose={() => setMenuOpen(false)}
                sx={{ display: { xs: 'block', sm: 'none' } }}
                slotProps={{ paper: { sx: { width: 280, maxWidth: '85vw' } } }}>
                <Box id="mobile-navigation" component="nav" aria-label={t("Main navigation")}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
                        <Typography variant="h6" color="primary" fontWeight={700}>EverShop</Typography>
                        <IconButton aria-label={t("Close navigation")} onClick={() => setMenuOpen(false)}><CloseIcon /></IconButton>
                    </Box>
                    <List>
                        {[
                            { label: t("Home"), to: '/' },
                            { label: t("Shop"), to: '/shop' },
                            { label: t("Categories"), to: '/#categories' },
                            { label: t("Shopping Cart"), to: '/cart' },
                            ...(isAuthenticated ? [
                                { label: t("My Account"), to: '/profile' },
                                { label: t("My Orders"), to: '/profile?section=orders' }
                            ] : [
                                { label: t("Sign In"), to: '/login' },
                                { label: t("Create Account"), to: '/register' }
                            ])
                        ].map(item => (
                            <ListItemButton key={item.to} component={Link} to={item.to} onClick={() => setMenuOpen(false)}>
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                        {isAuthenticated && (
                            <ListItemButton component="button" onClick={handleLogout} sx={{ width: '100%' }}>
                                <ListItemText primary={t('Logout')} />
                            </ListItemButton>
                        )}
                    </List>
                </Box>
            </Drawer>
        </AppBar>
    );
}
