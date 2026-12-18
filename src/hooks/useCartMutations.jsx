import { translate as t } from '../stores/useLanguageStore';
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../stores/useAuthStore';
import { getCartError, requireCartInteger } from './cartHelpers';

const activeRequests = new Map();

export function clearCartData(queryClient) {
    for (const controller of activeRequests.values()) controller.abort();
    activeRequests.clear();
    void queryClient.cancelQueries({ queryKey: ['Cart'] });
    queryClient.removeQueries({ queryKey: ['Cart'] });
    for (const mutation of queryClient.getMutationCache().getAll()) {
        if (mutation.options.mutationKey?.[0] === 'Cart') queryClient.getMutationCache().remove(mutation);
    }
}

function useCartMutation(operation, request, successMessage) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const sessionId = useAuthStore(state => state.sessionId);

    return useMutation({
        mutationKey: ['Cart', sessionId, operation],
        retry: false,
        mutationFn: async variables => {
            if (useAuthStore.getState().sessionId !== sessionId) {
                throw new axios.CanceledError('The authentication session changed.');
            }
            if (activeRequests.has(sessionId)) {
                const error = new Error('A cart update is already in progress.');
                error.code = 'ERR_CART_BUSY';
                throw error;
            }

            const controller = new AbortController();
            activeRequests.set(sessionId, controller);
            try {
                await request(variables, {
                    requiresAuth: true,
                    authSessionId: sessionId,
                    signal: controller.signal
                });
            } finally {
                if (activeRequests.get(sessionId) === controller) activeRequests.delete(sessionId);
            }
        },
        onSuccess: async () => {
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.success(t(successMessage));
            await queryClient.cancelQueries({ queryKey: ['Cart', sessionId] });
            if (useAuthStore.getState().sessionId !== sessionId) return;
            await queryClient.invalidateQueries({ queryKey: ['Cart', sessionId] });
        },
        onError: error => {
            if (axios.isCancel(error) || error.code === 'ERR_CART_BUSY') return;
            if (!useAuthStore.getState().isAuthenticated
                && (error.code === 'ERR_AUTH_REQUIRED' || error.response?.status === 401)) {
                toast.error(t(getCartError(error)));
                navigate('/login');
                return;
            }
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.error(t(getCartError(error)));
        }
    });
}

export function useAddToCart() {
    const navigate = useNavigate();
    const isCartPending = useIsMutating({ mutationKey: ['Cart'] }) > 0;
    const mutation = useCartMutation('add', ({ productId, count, stock }, config) => {
        const ProductId = requireCartInteger(productId, 'Product ID');
        const Count = requireCartInteger(count, 'Quantity');
        if (Number.isFinite(stock) && Count > stock) {
            const error = new Error('The selected quantity is not available.');
            error.code = 'ERR_CART_INPUT';
            throw error;
        }
        return axiosInstance.post('/Carts', { ProductId, Count }, config);
    }, 'Product added to your cart.');

    const addToCart = (productId, count = 1, stock) => {
        if (!useAuthStore.getState().isAuthenticated) {
            navigate('/login');
            return;
        }
        if (isCartPending) return;
        mutation.mutate({ productId, count, stock });
    };

    return { ...mutation, addToCart, isCartPending };
}

export const useUpdateCartItem = () => useCartMutation('update', ({ productId, count }, config) =>
    axiosInstance.patch(`/Carts/${requireCartInteger(productId, 'Product ID')}`, {
        count: requireCartInteger(count, 'Quantity')
    }, config), 'Cart quantity updated.');

export const useRemoveCartItem = () => useCartMutation('remove', ({ productId }, config) =>
    axiosInstance.delete(`/Carts/${requireCartInteger(productId, 'Product ID')}`, config), 'Product removed from your cart.');

export const useClearCart = () => useCartMutation('clear', (_variables, config) =>
    axiosInstance.delete('/Carts/clear', config), 'Your cart has been cleared.');
