import { translate as t, useLanguageStore } from "../stores/useLanguageStore";
import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../stores/useAuthStore';

const activeCheckouts = new Set();
const successMessage = 'Checkout request submitted successfully!';
const uncertainMessage = 'No reliable checkout result is available. Your request may have reached the store. Do not submit again or assume payment was made. Contact the store to check the status.';

export const useCheckout = () => {
    const language = useLanguageStore(state => state.language);

    const queryClient = useQueryClient();
    const sessionId = useAuthStore(state => state.sessionId);
    const mutationKey = ['Cart', sessionId, 'checkout'];
    const attempts = useMutationState({
        filters: { mutationKey, exact: true },
        select: mutation => ({ status: mutation.state.status, error: mutation.state.error })
    });
    const unresolved = attempts.find(attempt => attempt.status === 'success'
        || attempt.error?.code === 'ERR_CHECKOUT_UNCERTAIN');
    const previousError = attempts.at(-1)?.error;

    const refreshCart = async () => {
        if (useAuthStore.getState().sessionId !== sessionId) return;
        await queryClient.cancelQueries({ queryKey: ['Cart', sessionId] });
        if (useAuthStore.getState().sessionId !== sessionId) return;
        await queryClient.invalidateQueries({ queryKey: ['Cart', sessionId] });
    };

    const mutation = useMutation({
        mutationKey,
        retry: false,
        gcTime: Infinity,
        mutationFn: async ({ PaymentMethod, cartSignature }) => {
            if (useAuthStore.getState().sessionId !== sessionId) {
                throw new axios.CanceledError('The authentication session changed.');
            }
            const unresolvedAttempt = queryClient.getMutationCache().findAll({ mutationKey, exact: true })
                .find(attempt => attempt.state.status === 'success'
                    || attempt.state.error?.code === 'ERR_CHECKOUT_UNCERTAIN');
            if (unresolvedAttempt) {
                throw createCheckoutError(unresolvedAttempt.state.status === 'success'
                    ? 'This checkout request has already been submitted.' : uncertainMessage, 'ERR_CHECKOUT_BLOCKED');
            }
            const otherCartRequestsPending = queryClient.isMutating({ mutationKey: ['Cart', sessionId] })
                > queryClient.isMutating({ mutationKey, exact: true });
            if (activeCheckouts.has(sessionId) || otherCartRequestsPending) {
                throw createCheckoutError('A cart or checkout request is already in progress.', 'ERR_CHECKOUT_BUSY');
            }
            if (PaymentMethod !== 'Visa') {
                throw createCheckoutError('Select a supported payment method.', 'ERR_CHECKOUT_VALIDATION');
            }

            activeCheckouts.add(sessionId);
            const controller = new AbortController();
            const unsubscribe = useAuthStore.subscribe(state => {
                if (state.sessionId !== sessionId) controller.abort();
            });
            let submitted = false;

            try {
                await queryClient.cancelQueries({ queryKey: ['Cart', sessionId] });
                await queryClient.refetchQueries({ queryKey: ['Cart', sessionId, language], exact: true, type: 'all' }, { throwOnError: true });
                if (controller.signal.aborted) throw new axios.CanceledError('The authentication session changed.');
                const cartState = queryClient.getQueryState(['Cart', sessionId, language]);
                const cart = cartState?.data;
                if (cartState?.status !== 'success' || !cart?.items.length) {
                    throw createCheckoutError('Your cart is empty or unavailable. Review your cart before checking out.', 'ERR_CHECKOUT_VALIDATION');
                }
                if (getCheckoutCartSignature(cart) !== cartSignature) {
                    throw createCheckoutError('Your cart changed. Review the updated items and totals before placing your order.', 'ERR_CHECKOUT_CART_CHANGED');
                }

                submitted = true;
                const response = await axiosInstance.post('/Checkouts', { PaymentMethod }, {
                    requiresAuth: true,
                    authSessionId: sessionId,
                    signal: controller.signal,
                    timeout: 30000
                });
                const data = response.data;
                const hasErrors = [data?.errors, data?.error].some(value => value && Object.keys(value).length > 0);
                if (data?.success === false || hasErrors) {
                    throw createCheckoutError(getCheckoutError({ response }), 'ERR_CHECKOUT_REJECTED');
                }
                return response.data;
            } catch (error) {
                if (axios.isCancel(error) || controller.signal.aborted) {
                    throw new axios.CanceledError('The authentication session changed.');
                }
                if (submitted && !error.code?.startsWith('ERR_CHECKOUT_')
                    && (!error.response || error.response.status >= 500)) {
                    throw createCheckoutError(error.response
                        ? `${getCheckoutError(error)}\n${uncertainMessage}` : uncertainMessage, 'ERR_CHECKOUT_UNCERTAIN');
                }
                throw error;
            } finally {
                unsubscribe();
                activeCheckouts.delete(sessionId);
            }
        },
        onSuccess: async () => {
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.success(t(successMessage));
            await Promise.all([
                refreshCart(),
                queryClient.invalidateQueries({ queryKey: ['Profile', sessionId] })
            ]);
        },
        onError: async error => {
            if (axios.isCancel(error) || error.code === 'ERR_CHECKOUT_BUSY') return;
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.error(t(getCheckoutError(error)));
            if (error.code === 'ERR_CHECKOUT_UNCERTAIN') await refreshCart();
        }
    });

    const isPending = mutation.isPending || attempts.some(attempt => attempt.status === 'pending');
    let submittedMessage = '';
    let outcomeMessage = '';
    let errorMessage = '';
    if (unresolved?.status === 'success') submittedMessage = successMessage;
    else if (unresolved) outcomeMessage = unresolved.error.message;
    else if (previousError && !axios.isCancel(previousError) && previousError.code !== 'ERR_CHECKOUT_BUSY') {
        errorMessage = getCheckoutError(previousError);
    }

    return {
        ...mutation,
        isPending,
        isLocked: Boolean(unresolved) || isPending,
        successMessage: submittedMessage,
        outcomeMessage,
        errorMessage
    };
};

export function getCheckoutCartSignature(cart) {
    return JSON.stringify({
        items: cart.items.map(item => ({
            productId: item.productId,
            count: item.count,
            price: item.price,
            discount: item.discount,
            finalPrice: item.finalPrice,
            totalPrice: item.totalPrice
        })).sort((first, second) => first.productId - second.productId),
        subTotal: cart.subTotal,
        totalDiscount: cart.totalDiscount,
        cartTotal: cart.cartTotal
    });
}

function createCheckoutError(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function getCheckoutError(error) {
    if (error.code?.startsWith('ERR_CHECKOUT_')) return error.message;
    if (error.code === 'ERR_AUTH_REQUIRED' || error.response?.status === 401) {
        return 'Please sign in again before checking out.';
    }
    if (error.response?.status === 403) return 'You do not have permission to check out.';
    if (error.response?.status === 429) return 'Too many requests. Please try again later.';
    if (!error.response) return 'Unable to connect to checkout. Please check your connection.';

    const data = error.response.data;
    const errors = data?.errors;
    let messages = [data?.error || data?.message];
    if (typeof data === 'string') messages = [data];
    if (typeof errors === 'string') messages = [errors];
    if (Array.isArray(errors) && errors.length) messages = errors;
    if (errors && !Array.isArray(errors) && typeof errors === 'object' && Object.keys(errors).length) messages = Object.values(errors).flat();

    const message = messages.map(item => {
        if (typeof item === 'string') return item;
        return item?.description || item?.message;
    })
        .filter(item => typeof item === 'string' && item.trim() && !item.trim().startsWith('<'))
        .map(item => item.trim()).join(' ').slice(0, 600);
    return message || 'Checkout was rejected. Please review your cart and try again.';
}
