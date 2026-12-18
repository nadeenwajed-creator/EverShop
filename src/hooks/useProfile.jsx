import { translate as t, useLanguageStore } from "../stores/useLanguageStore";
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../stores/useAuthStore';

export function useProfile() {
    const language = useLanguageStore(state => state.language);
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const sessionId = useAuthStore(state => state.sessionId);
    return useQuery({
        queryKey: ['Profile', sessionId, language],
        enabled: isAuthenticated,
        retry: false,
        gcTime: 0,
        queryFn: async ({ signal }) => {
            const response = await axiosInstance.get('/Profile', { language, requiresAuth: true, authSessionId: sessionId, signal });
            checkProfileResponse(response);
            const data = response.data;
            if (!data || typeof data.email !== 'string' || !data.email.trim()) {
                const error = new Error('The server returned an unsupported profile response. Please try again.');
                error.code = 'ERR_PROFILE_RESPONSE';
                throw error;
            }
            const validOrders = Array.isArray(data.orders) && data.orders.every(order => order
                && Number.isSafeInteger(order.id) && order.id > 0
                && Number.isFinite(order.amountPaid) && order.amountPaid >= 0
                && (order.status === null || typeof order.status === 'string')
                && (order.paymentStatus === null || typeof order.paymentStatus === 'string')
                && (order.orderDate === null || typeof order.orderDate === 'string'));
            return {
                fullName: typeof data.fullName === 'string' ? data.fullName : '',
                email: data.email,
                phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber : '',
                city: typeof data.city === 'string' ? data.city : null,
                orders: validOrders ? data.orders : null
            };
        }
    });
}

const activeRequests = new Set();

function useProfileMutation(endpoint, successMessage) {
    const queryClient = useQueryClient();
    const sessionId = useAuthStore(state => state.sessionId);
    const busy = useIsMutating({ mutationKey: ['Profile', sessionId] }) > 0;
    const mutation = useMutation({
        mutationKey: ['Profile', sessionId, endpoint],
        retry: false,
        gcTime: 0,
        mutationFn: async values => {
            if (useAuthStore.getState().sessionId !== sessionId) throw new axios.CanceledError('The authentication session changed.');
            if (activeRequests.has(sessionId)) throw new Error('An account update is already in progress.');
            activeRequests.add(sessionId);
            let body;
            if (endpoint === '/Profile') body = { email: values.email };
            else if (endpoint === '/Profile/change-email') body = { NewEmail: values.NewEmail };
            else body = {
                CurrentPassword: values.CurrentPassword,
                NewPassword: values.NewPassword,
                ConfirmNewPassword: values.ConfirmNewPassword
            };
            try {
                const response = await axiosInstance.patch(endpoint, body, {
                    requiresAuth: true, authSessionId: sessionId
                });
                if (useAuthStore.getState().sessionId !== sessionId) throw new axios.CanceledError('The authentication session changed.');
                checkProfileResponse(response);
                return response.data;
            } finally {
                activeRequests.delete(sessionId);
            }
        },
        onSuccess: async () => {
            if (useAuthStore.getState().sessionId !== sessionId) return;
            toast.success(t(successMessage));
            await queryClient.invalidateQueries({ queryKey: ['Profile', sessionId] });
        },
        onError: error => {
            if (!axios.isCancel(error) && useAuthStore.getState().sessionId === sessionId) toast.error(t(getProfileError(error)));
        }
    });
    return { ...mutation, busy };
}

export const useUpdateProfile = () => useProfileMutation('/Profile', 'Profile updated successfully!');

export const useChangeEmail = () => useProfileMutation('/Profile/change-email',
    'Confirmation email sent. Please confirm your new email address to complete the change.');

export const useChangePassword = () => useProfileMutation('/Profile/change-password',
    'Password changed successfully!');

export function getProfileError(error) {
    if (error.code === 'ERR_AUTH_REQUIRED' || error.response?.status === 401) return 'Please sign in again to manage your account.';
    if (error.response?.status === 403) return 'You do not have permission to update this account.';
    if (error.response?.status === 429) return 'Too many requests. Please try again later.';
    if (error.code === 'ERR_PROFILE_RESPONSE') return error.message;
    if (!error.response) return 'Unable to load or update your account. Please check your connection.';
    const data = error.response.data;
    const errors = data?.errors;
    let messages = [data?.error || data?.message];
    if (typeof data === 'string') messages = [data];
    if (typeof errors === 'string') messages = [errors];
    if (Array.isArray(errors) && errors.length) messages = errors;
    if (errors && !Array.isArray(errors) && typeof errors === 'object' && Object.keys(errors).length) messages = Object.values(errors).flat();
    return messages.map(value => {
        if (typeof value === 'string') return value;
        return value?.description || value?.message;
    })
        .filter(value => typeof value === 'string' && value.trim() && !value.trim().startsWith('<'))
        .map(value => value.trim()).join(' ').slice(0, 600) || 'The account request failed. Please try again.';
}

function checkProfileResponse(response) {
    const data = response.data;
    const hasErrors = [data?.errors, data?.error].some(value => value && Object.keys(value).length > 0);
    if (data?.success === false || hasErrors) {
        const error = new Error(getProfileError({ response }));
        error.code = 'ERR_PROFILE_RESPONSE';
        throw error;
    }
}
