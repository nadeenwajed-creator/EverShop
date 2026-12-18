import { useLanguageStore } from '../stores/useLanguageStore';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../stores/useAuthStore';
import { parseCartResponse } from './cartHelpers';

export const useCart = () => {
    const language = useLanguageStore(state => state.language);
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const sessionId = useAuthStore(state => state.sessionId);

    return useQuery({
        queryKey: ['Cart', sessionId, language],
        queryFn: async ({ signal }) => {
            const response = await axiosInstance.get('/Carts', {
                language,
                requiresAuth: true,
                authSessionId: sessionId,
                signal
            });
            return parseCartResponse(response.data);
        },
        enabled: isAuthenticated,
        retry: false,
        staleTime: 1000 * 60
    });
};
