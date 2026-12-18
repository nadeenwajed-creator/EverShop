import { useLanguageStore } from '../stores/useLanguageStore';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';

export const useProducts = (categoryId, filters = {}) => {
    const language = useLanguageStore(state => state.language);

    const getProducts = async () => {

        const response = await axiosInstance.get(
            '/Products',
            {
                language,
                params: {
                    categoryId: categoryId || undefined,
                    ...filters
                }
            }
        );

        const result = response.data?.response;
        const isPrice = value => (typeof value === 'number'
            || (typeof value === 'string' && value.trim() !== ''))
            && Number.isFinite(Number(value)) && Number(value) >= 0;

        if (!result || !Array.isArray(result.data)
            || !Number.isSafeInteger(result.totalCount) || result.totalCount < 0
            || !Number.isSafeInteger(result.page) || result.page < 1
            || !Number.isSafeInteger(result.limit) || result.limit < 1
            || result.data.length > result.limit || result.data.length > result.totalCount
            || result.data.some(product => !product
                || !['string', 'number'].includes(typeof product.id)
                || !String(product.id).trim()
                || typeof product.name !== 'string' || !product.name.trim()
                || !isPrice(product.price)
                || (product.finalPrice != null && !isPrice(product.finalPrice)))) {
            throw new Error('Unexpected products response.');
        }

        return {
            ...result,
            data: result.data.map(product => ({
                ...product,
                image: typeof product.image === 'string' ? product.image.trim() : '',
                rate: Number.isFinite(Number(product.rate))
                    ? Math.min(5, Math.max(0, Number(product.rate))) : 0,
                discount: Number.isFinite(Number(product.discount))
                    ? Math.min(100, Math.max(0, Number(product.discount))) : 0,
                reviewsCount: Number.isSafeInteger(product.reviewsCount)
                    && product.reviewsCount >= 0 ? product.reviewsCount : null
            }))
        };
    };

    return useQuery({
        queryKey: ['Products', categoryId, filters, language],
        queryFn: getProducts,
        staleTime: 1000 * 60 * 5
    });
};
