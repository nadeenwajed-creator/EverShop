import { Outlet } from 'react-router';
import Box from '@mui/material/Box';

export default function AuthLayout() {
    return (
        <Box sx={{ minHeight: '100vh' }}>
            <Outlet />
        </Box>
    );
}