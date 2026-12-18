import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Box from '@mui/material/Box';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import BackToTop from '../components/BackToTop';

export default function MainLayout() {
    const { pathname, hash, key } = useLocation();

    useEffect(() => {
        if (hash !== '#categories') return;
        const frame = requestAnimationFrame(() => {
            document.getElementById('categories')?.scrollIntoView({ block: 'start' });
        });
        return () => cancelAnimationFrame(frame);
    }, [pathname, hash, key]);

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <Navbar />

            <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
                <Outlet />
            </Box>

            <Footer />
            <BackToTop />
        </Box>
    );
}
