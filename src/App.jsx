import { RouterProvider } from 'react-router/dom';
import router from './router';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuthStore } from './stores/useAuthStore';
import { clearCartData } from './hooks/useCartMutations';

import {
    QueryClient,
    QueryClientProvider
} from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function App() {
    useEffect(() => useAuthStore.subscribe((state, previous) => {
        if (state.sessionId !== previous.sessionId) {
            clearCartData(queryClient);
            toast.dismiss();
            toast.clearWaitingQueue();
        }
    }), []);

    return (
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
            <Box sx={{
                '--toastify-font-family': 'Inter, Arial, sans-serif',
                '--toastify-color-success': '#0D5556',
                '--toastify-color-progress-success': '#0D5556',
                '& .Toastify__toast': { borderRadius: '12px', color: 'text.primary' },
                '& .Toastify__toast-container': { maxWidth: 'calc(100vw - 32px)' }
            }}>
                <ToastContainer position="top-right" autoClose={4000} limit={3} />
            </Box>
        </QueryClientProvider>
    );
}
