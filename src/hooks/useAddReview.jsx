import { translate as t } from '../stores/useLanguageStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../stores/useAuthStore';

export function useAddReview(productId) {
    const queryClient = useQueryClient();
    const sessionId = useAuthStore(state => state.sessionId);
    const mutation = useMutation({
        retry: false,
        gcTime: 0,
        mutationFn: async ({ Rating, Comment }) => {
            const session = useAuthStore.getState();
            if (session.sessionId !== sessionId) throw new axios.CanceledError('The authentication session changed.');
            if (!session.isAuthenticated) {
                const error = new Error('Please sign in to submit a review.');
                error.code = 'ERR_AUTH_REQUIRED';
                throw error;
            }
            if (!Number.isSafeInteger(Number(productId)) || Number(productId) < 1
                || !Number.isInteger(Rating) || Rating < 1 || Rating > 5
                || typeof Comment !== 'string' || !Comment.trim()) {
                const error = new Error('Choose a rating from 1 to 5 and enter a comment.');
                error.code = 'ERR_REVIEW_INPUT';
                throw error;
            }
            const response = await axiosInstance.post(`/Products/${productId}/reviews`, {
                Rating, Comment: Comment.trim()
            }, { requiresAuth: true, authSessionId: sessionId });
            if (useAuthStore.getState().sessionId !== sessionId) throw new axios.CanceledError('The authentication session changed.');
            return response.data;
        },
        onSuccess: async () => {
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.success(t('Review submitted successfully!'));
            await queryClient.invalidateQueries({ queryKey: ['Product', productId] });
        },
        onError: error => {
            if (!axios.isCancel(error) && useAuthStore.getState().sessionId === sessionId) {
                toast.error(t(getReviewError(error)));
            }
        }
    });
    return { ...mutation, errorMessage: mutation.error ? getReviewError(mutation.error) : '' };
}

function getReviewError(error) {
    if (error.code === 'ERR_AUTH_REQUIRED' || error.response?.status === 401) return 'Please sign in to submit a review.';
    if (error.code === 'ERR_REVIEW_INPUT') return error.message;
    if (!error.response) return 'Unable to submit your review. Please check your connection.';
    const data = error.response.data;
    const errors = data?.errors;
    let messages = [data?.message];
    if (typeof data === 'string') messages = [data];
    if (typeof errors === 'string') messages = [errors];
    if (Array.isArray(errors) && errors.length) messages = errors;
    if (errors && !Array.isArray(errors) && typeof errors === 'object' && Object.keys(errors).length) messages = Object.values(errors).flat();
    const message = messages.map(value => {
        if (typeof value === 'string') return value;
        return value?.description || value?.message;
    }).filter(value => typeof value === 'string' && value.trim() && !value.trim().startsWith('<'))
        .map(value => value.trim()).join(' ').slice(0, 600);
    if (message) return message;
    if (error.response.status === 403) return 'You are not eligible to review this product. Purchase and order approval requirements are checked by the store.';
    if (error.response.status === 429) return 'Too many requests. Please try again later.';
    return 'Your review could not be submitted. Please try again.';
}
