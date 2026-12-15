import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export const useProducts = (categoryId, filters = {}) => {

    const getProducts = async () => {

        const response = await axios.get(
            'https://knowledgeshop.runasp.net/api/Products',
            {
                headers: {
                    'Accept-Language': 'en'
                },
                params: {
                    categoryId: categoryId || undefined,
                    ...filters
                }
            }
        );

        return response.data.response;
    };

    return useQuery({
        queryKey: ['Products', categoryId, filters],
        queryFn: getProducts,
        staleTime: 1000 * 60 * 5
    });
};