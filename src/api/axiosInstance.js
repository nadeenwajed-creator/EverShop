import axios from 'axios';
import { getValidToken, useAuthStore } from '../stores/useAuthStore.js';
import { useLanguageStore } from '../stores/useLanguageStore.js';

const baseURL = 'https://knowledgeshop.runasp.net/api';

const axiosInstance = axios.create({
    baseURL,
    headers: { 'Accept-Language': 'en' }
});

const protectedRequests = new WeakMap();

function isApiRequest(config) {
    try {
        const url = new URL(axiosInstance.getUri(config), `${baseURL}/`);
        const api = new URL(baseURL);
        return url.origin === api.origin
            && (url.pathname === api.pathname || url.pathname.startsWith(`${api.pathname}/`));
    } catch {
        return false;
    }
}

axiosInstance.interceptors.request.use(config => {
    if (isApiRequest(config)) {
        config.headers.set('Accept-Language', config.language || useLanguageStore.getState().language);
    }
    config.headers.delete('Authorization');
    if (config.requiresAuth !== true) return config;

    if (!isApiRequest(config)) {
        throw new axios.AxiosError('Protected requests must use the store API.', 'ERR_AUTH_ORIGIN', config);
    }

    const session = useAuthStore.getState();
    if (config.authSessionId !== undefined && config.authSessionId !== session.sessionId) {
        throw new axios.CanceledError('The authentication session changed.', config);
    }
    const token = getValidToken(session.token);
    if (!token) {
        if (session.token || session.isAuthenticated) session.logout();
        throw new axios.AxiosError('Please sign in to continue.', 'ERR_AUTH_REQUIRED', config);
    }

    config.headers.set('Authorization', `Bearer ${token}`);
    protectedRequests.set(config, session);
    return config;
});

axiosInstance.interceptors.response.use(
    response => {
        protectedRequests.delete(response.config);
        return response;
    },
    error => {
        const session = protectedRequests.get(error.config);
        protectedRequests.delete(error.config);

        if (error.response?.status === 401 && session && useAuthStore.getState() === session) {
            session.logout();
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
