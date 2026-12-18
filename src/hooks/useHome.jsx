import { useLanguageStore } from '../stores/useLanguageStore';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';

export const useHome = () => {
    const language = useLanguageStore(state => state.language);

    const getHome = async () => {
        const response = await axiosInstance.get(
            '/Home',
            {
                language,
                params: { limit: 4, sectionLimit: 4 }
            }
        );

        const home = response.data?.response;
        if (!home || typeof home !== 'object' || Array.isArray(home)) {
            throw new Error('Unexpected Home response.');
        }

        const sections = ['banners', 'categories', 'deals', 'newArrivals',
            'bestSellers', 'topRated', 'categorySections'];
        if (sections.some(section => home[section] != null && !Array.isArray(home[section]))) {
            throw new Error('Unexpected Home section response.');
        }

        const isId = value => (typeof value === 'string' && value.trim() !== '')
            || (typeof value === 'number' && Number.isFinite(value));
        const isText = value => typeof value === 'string' && value.trim() !== '';
        const isNumber = value => (typeof value === 'number'
            || (typeof value === 'string' && value.trim() !== ''))
            && Number.isFinite(Number(value));
        const imageUrl = value => typeof value === 'string' ? value.trim() : '';

        // Ignore malformed entries, while keeping the API's prices and ratings unchanged.
        const getProducts = products => (Array.isArray(products) ? products : [])
            .filter(product => product && isId(product.id) && isText(product.name)
                && isNumber(product.price) && Number(product.price) >= 0
                && isNumber(product.finalPrice) && Number(product.finalPrice) >= 0
                && isNumber(product.rate) && Number(product.rate) >= 0 && Number(product.rate) <= 5
                && isNumber(product.discount) && Number(product.discount) >= 0
                && Number(product.discount) <= 100
                && Number.isSafeInteger(product.reviewsCount) && product.reviewsCount >= 0)
            .slice(0, 4)
            .map(product => ({ ...product, image: imageUrl(product.image) }));

        return {
            banners: (home.banners || []).filter(banner => banner && isId(banner.id))
                .map(banner => ({
                    ...banner,
                    image: imageUrl(banner.image),
                    title: isText(banner.title) ? banner.title : '',
                    subtitle: isText(banner.subtitle) ? banner.subtitle : '',
                    linkValue: isId(banner.linkValue) ? String(banner.linkValue) : ''
                })),
            categories: (home.categories || [])
                .filter(category => category && isId(category.id) && isText(category.name))
                .map(category => ({ ...category, image: imageUrl(category.image) })),
            deals: getProducts(home.deals),
            newArrivals: getProducts(home.newArrivals),
            bestSellers: getProducts(home.bestSellers),
            topRated: getProducts(home.topRated),
            categorySections: (home.categorySections || [])
                .filter(section => section && isId(section.categoryId) && isText(section.categoryName))
                .map(section => ({
                    ...section,
                    categoryImage: imageUrl(section.categoryImage),
                    products: getProducts(section.products)
                }))
        };
    };

    return useQuery({
        queryKey: ['Home', { limit: 4, sectionLimit: 4 }, language],
        queryFn: getHome,
        staleTime: 1000 * 60 * 5
    });
};
