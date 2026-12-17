export function getCartError(error) {
    if (error.code === 'ERR_CART_RESPONSE') return 'The cart service returned unexpected data. Please try again.';
    if (error.code === 'ERR_AUTH_REQUIRED' || error.response?.status === 401) {
        return 'Please sign in again to use your cart.';
    }
    if (error.response?.status === 403) return 'You do not have permission to access this cart.';
    if (error.response?.status === 429) return 'Too many requests. Please try again later.';
    if (error.response?.status >= 500) return 'The cart service is unavailable. Please try again later.';
    if (!error.response) return error.code === 'ERR_CART_INPUT'
        ? error.message : 'Unable to connect to the cart service. Please try again.';

    const data = error.response.data;
    const errors = data?.errors;
    const messages = Array.isArray(errors) ? errors
        : errors && typeof errors === 'object' ? Object.values(errors).flat()
            : [typeof data === 'string' ? data : data?.message];

    return messages.map(item => typeof item === 'string' ? item : item?.description || item?.message)
        .filter(item => typeof item === 'string' && item.trim() && !item.trim().startsWith('<'))
        .map(item => item.trim()).join(' ').slice(0, 600)
        || 'The cart could not be updated. Please try again.';
}

export function requireCartInteger(value, label) {
    const validType = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
    const number = Number(value);
    if (!validType || !Number.isSafeInteger(number) || number < 1) {
        const error = new Error(`${label} must be a positive whole number.`);
        error.code = 'ERR_CART_INPUT';
        throw error;
    }
    return number;
}

export function parseCartResponse(data) {
    const isMoney = value => (typeof value === 'number'
        || (typeof value === 'string' && value.trim() !== ''))
        && Number.isFinite(Number(value)) && Number(value) >= 0;
    const isPositiveInteger = value => isMoney(value)
        && Number.isSafeInteger(Number(value)) && Number(value) > 0;
    const error = new Error('Unexpected cart response.');
    error.code = 'ERR_CART_RESPONSE';

    if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray(data.items)
        || !['subTotal', 'totalDiscount', 'cartTotal'].every(key => isMoney(data[key]))
        || data.items.some(item => !item || typeof item !== 'object' || Array.isArray(item)
            || !isPositiveInteger(item.productId) || !isPositiveInteger(item.count)
            || typeof item.productName !== 'string' || !item.productName.trim()
            || !['price', 'finalPrice', 'discount', 'totalPrice'].every(key => isMoney(item[key]))
            || Number(item.discount) > 100)
        || new Set(data.items.map(item => Number(item.productId))).size !== data.items.length
        || !Number.isSafeInteger(data.items.reduce((sum, item) => sum + Number(item.count), 0))) {
        throw error;
    }

    return {
        items: data.items.map(item => ({
            productId: Number(item.productId),
            productName: item.productName,
            productImage: typeof item.productImage === 'string' ? item.productImage.trim() : '',
            count: Number(item.count),
            price: Number(item.price),
            discount: Number(item.discount),
            finalPrice: Number(item.finalPrice),
            totalPrice: Number(item.totalPrice)
        })),
        subTotal: Number(data.subTotal),
        totalDiscount: Number(data.totalDiscount),
        cartTotal: Number(data.cartTotal)
    };
}
