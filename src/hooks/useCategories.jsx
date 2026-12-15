import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export const useCategories = () => {

    const getCategories = async () => {

        const response = await axios.get(
            'https://knowledgeshop.runasp.net/api/Categories',
            {
                headers: {
                    'Accept-Language': 'en'
                },
                params: {
                    page: 1,
                    limit: 100
                }
            }
        );

        const categories = response.data?.response?.data;
        if (!Array.isArray(categories) || categories.some(category =>
            !category || !['string', 'number'].includes(typeof category.id)
            || !String(category.id).trim()
            || typeof category.name !== 'string' || !category.name.trim()
        )) {
            throw new Error('Unexpected categories response.');
        }

        return categories.map(category => ({
            ...category,
            image: typeof category.image === 'string' ? category.image.trim() : ''
        }));
    };

    return useQuery({
        queryKey: ['Categories'],
        queryFn: getCategories,
        staleTime: 1000 * 60 * 5
    });
};
