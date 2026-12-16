export function getRecoveryError(error, fallback) {
    if (!error.response) return 'Unable to connect to the server. Please try again.';
    if (error.response.status === 429) return 'Too many attempts. Please try again later.';
    if (error.response.status >= 500) return 'Server error. Please try again later.';

    const data = error.response.data;
    const backendErrors = data?.errors;
    const messages = Array.isArray(backendErrors)
        ? backendErrors
        : backendErrors && typeof backendErrors === 'object'
            ? Object.values(backendErrors).flat()
            : [typeof data === 'string' ? data : data?.message];

    return messages
        .map(item => typeof item === 'string' ? item
            : typeof item?.description === 'string' ? item.description : item?.message)
        .filter(item => typeof item === 'string' && item.trim() && !item.trim().startsWith('<'))
        .map(item => item.trim())
        .join(' ').slice(0, 600) || fallback;
}
