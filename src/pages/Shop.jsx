import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import useMediaQuery from '@mui/material/useMediaQuery';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';

import Products from '../components/Products/Products';
import { useCategories } from '../hooks/useCategories';
import { useDebounce } from '../hooks/useDebounce';

function isValidPriceRange(min, max) {
    const validMin = min === '' || (Number.isFinite(Number(min)) && Number(min) >= 0);
    const validMax = max === '' || (Number.isFinite(Number(max)) && Number(max) >= 0);
    return validMin && validMax
        && (min === '' || max === '' || Number(min) <= Number(max));
}

export default function Shop() {
    const isDesktop = useMediaQuery('(min-width:1025px)');
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [searchParams, setSearchParams] = useSearchParams();

    const categoryId = searchParams.get('categoryId') || '';
    const pageParam = searchParams.get('page');
    const pageNumber = Number(pageParam);
    const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

    useEffect(() => {
        if (pageParam === null || pageParam === String(page)) return;
        setSearchParams(previous => {
            const params = new URLSearchParams(previous);
            if (page === 1) params.delete('page');
            else params.set('page', String(page));
            return params;
        }, { replace: true });
    }, [pageParam, page, setSearchParams]);

    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('default');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [validPrices, setValidPrices] = useState({});
    const [minRate, setMinRate] = useState('');

    const debouncedSearch = useDebounce(search, 500);

    const {
        data: categoryData,
        isPending: categoriesPending,
        isError: categoriesError
    } = useCategories();
    const categories = Array.isArray(categoryData) ? categoryData : [];

    const selectedCategory = categories.find(
        category => String(category.id) === categoryId
    );

    const changePage = (value, { replace = false, scroll = false } = {}) => {
        if (!Number.isSafeInteger(value) || value < 1) return;

        setSearchParams(previous => {

            const params = new URLSearchParams(previous);

            if (value === 1) {
                params.delete('page');
            } else {
                params.set('page', value);
            }

            return params;
        }, { replace });

        if (scroll) {
            requestAnimationFrame(() => {
                document.getElementById('shop-products')?.scrollIntoView({ block: 'start' });
            });
        }
    };

    const changePrice = (field, value) => {
        const nextMin = field === 'min' ? value : minPrice;
        const nextMax = field === 'max' ? value : maxPrice;
        if (field === 'min') setMinPrice(value);
        else setMaxPrice(value);

        // Keep the current request's constraints while the user corrects an invalid range.
        if (isValidPriceRange(nextMin, nextMax)) {
            setValidPrices({
                minPrice: nextMin === '' ? undefined : Number(nextMin),
                maxPrice: nextMax === '' ? undefined : Number(nextMax)
            });
            changePage(1);
        }
    };

    const changeCategory = (value) => {

        setSearchParams(previous => {

            const params = new URLSearchParams(previous);

            if (value) {
                params.set('categoryId', value);
            } else {
                params.delete('categoryId');
            }

            params.delete('page');

            return params;
        });
    };

    const resetFilters = () => {

        setSearch('');
        setSort('default');
        setMinPrice('');
        setMaxPrice('');
        setValidPrices({});
        setMinRate('');

        setSearchParams({});
    };

    const sortOptions = {
        default: {},
        priceLow: { sortBy: 'price', ascending: true },
        priceHigh: { sortBy: 'price', ascending: false },
        rating: { sortBy: 'rate', ascending: false },
        name: { sortBy: 'name', ascending: true }
    };

    const invalidPrice = !isValidPriceRange(minPrice, maxPrice);

    const filters = {
        search: debouncedSearch.trim() || undefined,
        ...validPrices,
        minRate: minRate !== '' ? Number(minRate) : undefined,
        page: page,
        limit: 12,
        ...sortOptions[sort]
    };

    const filterPanel = (
        <Box sx={{
            bgcolor: 'background.paper',
            border: isDesktop ? 1 : 0, borderColor: 'border.main',
            borderRadius: isDesktop ? '16px' : 0,
            p: 2.5,
            flex: 1, minHeight: 0, overflowY: 'auto'
        }}>

            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
            }}>

                <Typography
                    id="shop-filter-title"
                    variant="h6"
                    fontWeight={600}
                >
                    Filters
                </Typography>

                <Button
                    size="small"
                    onClick={resetFilters}
                >
                    Reset All
                </Button>
                {!isDesktop && (
                    <IconButton aria-label="Close filters" onClick={() => setFiltersOpen(false)}><CloseIcon /></IconButton>
                )}

            </Box>

            <Typography fontWeight={600}>
                Category
            </Typography>

            {categoriesPending && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
                    <CircularProgress size={18} />
                    <Typography variant="body2">Loading categories...</Typography>
                </Box>
            )}
            {categoriesError && (
                <Alert severity="error" sx={{ my: 1 }}>Failed to load categories.</Alert>
            )}
            {!categoriesPending && !categoriesError && categories.length === 0 && (
                <Alert severity="info" sx={{ my: 1 }}>No categories available.</Alert>
            )}

            <RadioGroup
                value={categoryId}
                onChange={(event) =>
                    changeCategory(event.target.value)
                }
            >

                <FormControlLabel
                    value=""
                    control={<Radio size="small" />}
                    label="All Categories"
                />

                {categories.map(category => (

                    <FormControlLabel
                        key={category.id}
                        value={String(category.id)}
                        control={<Radio size="small" />}
                        label={category.name}
                        sx={{ minWidth: 0, '& .MuiFormControlLabel-label': { overflowWrap: 'anywhere' } }}
                    />

                ))}

            </RadioGroup>

            <Divider sx={{ my: 2 }} />

            <Typography
                fontWeight={600}
                sx={{ mb: 2 }}
            >
                Price Range
            </Typography>

            <Box sx={{
                display: 'flex',
                gap: 1
            }}>

                <TextField
                    label="Min"
                    type="number"
                    size="small"
                    fullWidth
                    value={minPrice}
                    error={invalidPrice}
                    onChange={(event) => changePrice('min', event.target.value)}
                />

                <TextField
                    label="Max"
                    type="number"
                    size="small"
                    fullWidth
                    value={maxPrice}
                    error={invalidPrice}
                    onChange={(event) => changePrice('max', event.target.value)}
                />

            </Box>

            {invalidPrice && (
                <Typography
                    variant="caption"
                    color="error"
                >
                    Enter a valid price range. Results use the last valid range.
                </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography fontWeight={600}>
                Minimum Rating
            </Typography>

            <RadioGroup
                value={minRate}
                onChange={(event) => {
                    setMinRate(event.target.value);
                    changePage(1);
                }}
            >

                <FormControlLabel
                    value=""
                    control={<Radio size="small" />}
                    label="All Ratings"
                />

                <FormControlLabel
                    value="4.5"
                    control={<Radio size="small" />}
                    label="4.5 Stars & up"
                />

                <FormControlLabel
                    value="4"
                    control={<Radio size="small" />}
                    label="4 Stars & up"
                />

                <FormControlLabel
                    value="3"
                    control={<Radio size="small" />}
                    label="3 Stars & up"
                />

            </RadioGroup>

        </Box>
    );

    return (

        <Container maxWidth="lg" sx={{ py: 4 }}>

            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
            >
                <Box
                    component={Link}
                    to="/"
                    sx={{
                        color: 'primary.main',
                        textDecoration: 'none'
                    }}
                >
                    Home
                </Box>
                {' / Shop'}
            </Typography>

            <Typography
                variant="h4"
                sx={{
                    fontWeight: 700,
                    fontSize: { xs: 25, md: 32 },
                    overflowWrap: 'anywhere',
                    mb: 3
                }}
            >
                {selectedCategory?.name || 'All Products'}
            </Typography>

            <Box sx={{
                display: 'flex',
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
                gap: { xs: 1, sm: 2 },
                mb: 3
            }}>

                <TextField
                    fullWidth
                    size="small"
                    label="Search products"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        changePage(1);
                    }}
                />

                <TextField
                    select
                    size="small"
                    label="Sort by"
                    value={sort}
                    onChange={(event) => {
                        setSort(event.target.value);
                        changePage(1);
                    }}
                    sx={{
                        minWidth: { xs: 0, sm: 200 },
                        flex: { xs: 1, sm: '0 0 200px' }
                    }}
                >

                    <MenuItem value="default">
                        Default
                    </MenuItem>

                    <MenuItem value="priceLow">
                        Price: Low to High
                    </MenuItem>

                    <MenuItem value="priceHigh">
                        Price: High to Low
                    </MenuItem>

                    <MenuItem value="rating">
                        Top Rated
                    </MenuItem>

                    <MenuItem value="name">
                        Name: A-Z
                    </MenuItem>

                </TextField>
                {!isDesktop && (
                    <Button variant="outlined" startIcon={<FilterListIcon />} onClick={() => setFiltersOpen(true)}
                        aria-haspopup="dialog" aria-expanded={filtersOpen} sx={{ flexShrink: 0 }}>
                        Filters
                    </Button>
                )}

            </Box>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    md: isDesktop ? '240px minmax(0, 1fr)' : 'minmax(0, 1fr)'
                },
                gap: 3,
                alignItems: 'start'
            }}>

                {isDesktop && filterPanel}

                <Box id="shop-products" sx={{ minWidth: 0, scrollMarginTop: { xs: 72, sm: 80 } }}>
                    <Products
                        categoryId={categoryId}
                        filters={filters}
                        title={selectedCategory?.name || 'All Products'}
                        onPageChange={changePage}
                    />
                </Box>

            </Box>

            {!isDesktop && (
                <Drawer anchor="left" open={filtersOpen} onClose={() => setFiltersOpen(false)}
                    slotProps={{ paper: { sx: { width: 340, maxWidth: '100vw' } } }}>
                    <Box role="dialog" aria-labelledby="shop-filter-title"
                        sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                        {filterPanel}
                        <Box sx={{ p: 2, borderTop: 1, borderColor: 'border.main' }}>
                            <Button fullWidth variant="contained" disableElevation disabled={invalidPrice}
                                onClick={() => setFiltersOpen(false)}>Apply Filters</Button>
                        </Box>
                    </Box>
                </Drawer>
            )}
        </Container>
    );
}
