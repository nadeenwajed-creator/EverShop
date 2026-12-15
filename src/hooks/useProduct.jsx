import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export const useProduct = (id) => {

    const getProduct = async () => {

        const response = await axios.get(
            `https://knowledgeshop.runasp.net/api/Products/${id}`,
            {
                headers: {
                    'Accept-Language': 'en'
                }
            }
        );

        const product = response.data?.response;
        const isPrice = value => (typeof value === 'number'
            || (typeof value === 'string' && value.trim() !== ''))
            && Number.isFinite(Number(value)) && Number(value) >= 0;

        if (!product || Array.isArray(product)
            || typeof product.name !== 'string' || !product.name.trim()
            || !isPrice(product.price)
            || (product.finalPrice != null && !isPrice(product.finalPrice))) {
            throw new Error('Unexpected product response.');
        }

        return {
            ...product,
            image: typeof product.image === 'string' ? product.image.trim() : '',
            description: typeof product.description === 'string' ? product.description : '',
            subImages: Array.isArray(product.subImages)
                ? product.subImages.filter(image => typeof image === 'string' && image.trim())
                : [],
            reviews: Array.isArray(product.reviews)
                ? product.reviews.filter(review => review && typeof review === 'object'
                    && !Array.isArray(review)).map(review => ({
                    ...review,
                    userName: typeof review.userName === 'string' ? review.userName : 'Customer',
                    comment: typeof review.comment === 'string' ? review.comment : '',
                    createdAt: typeof review.createdAt === 'string' ? review.createdAt : '',
                    rating: Number.isFinite(Number(review.rating))
                        ? Math.min(5, Math.max(0, Number(review.rating))) : 0
                })) : [],
            quantity: isPrice(product.quantity) ? Math.floor(Number(product.quantity)) : 0,
            rate: Number.isFinite(Number(product.rate))
                ? Math.min(5, Math.max(0, Number(product.rate))) : 0,
            discount: Number.isFinite(Number(product.discount))
                ? Math.min(100, Math.max(0, Number(product.discount))) : 0
        };
    };

    return useQuery({
        queryKey: ['Product', id],
        queryFn: getProduct,
        staleTime: 1000 * 60 * 5,
        enabled: !!id
    });
};
