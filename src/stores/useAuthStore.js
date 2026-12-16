import { create } from 'zustand';

function getValidToken(value) {
    if (typeof value !== 'string') return null;

    const token = value.trim();
    if (!token || ['null', 'undefined', 'true', 'false', 'NaN'].includes(token)
        || /[\s"'{}[\]<>]/.test(token)) {
        return null;
    }

    // Check JWT structure and dates when present; opaque tokens remain supported.
    const parts = token.split('.');
    if (parts.length === 3) {
        try {
            if (!parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) return null;
            const decodePart = part => JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
            const header = decodePart(parts[0]);
            const payload = decodePart(parts[1]);
            if (!header || typeof header !== 'object' || Array.isArray(header)
                || !payload || typeof payload !== 'object' || Array.isArray(payload)) return null;

            const now = Date.now() / 1000;
            if (payload.exp !== undefined
                && (!Number.isFinite(payload.exp) || payload.exp <= now)) return null;
            if (payload.nbf !== undefined
                && (!Number.isFinite(payload.nbf) || payload.nbf > now)) return null;
        } catch {
            return null;
        }
    }

    // These client-side checks cannot verify a token's signature or server permissions.
    return token;
}

function readStoredToken() {
    try {
        const storedToken = window.localStorage.getItem('token');
        const token = getValidToken(storedToken);
        if (storedToken !== null && !token) window.localStorage.removeItem('token');
        return token;
    } catch {
        // Missing browser storage, blocked access, or invalid data means signed out.
        return null;
    }
}

const initialToken = readStoredToken();

export const useAuthStore = create((set) => ({
    token: initialToken,
    // This flag controls session UI only. The backend must authorize protected requests.
    isAuthenticated: Boolean(initialToken),

    login: (accessToken) => {
        const token = getValidToken(accessToken);
        if (!token) return false;

        try {
            window.localStorage.setItem('token', token);
        } catch {
            // Login can still work in memory, but will not survive a refresh.
        }

        set({ token, isAuthenticated: true });
        return true;
    },

    logout: () => {
        try {
            window.localStorage.removeItem('token');
        } catch {
            // Always clear the current tab's state, even if storage is unavailable.
        }

        set({ token: null, isAuthenticated: false });
    }
}));
