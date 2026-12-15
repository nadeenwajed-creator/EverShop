import { useState } from 'react';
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

import Products from '../components/Products/Products';
import { useCategories } from '../hooks/useCategories';
import { useDebounce } from '../hooks/useDebounce';

export default function Shop() {

    const [searchParams, setSearchParams] = useSearchParams();

    const categoryId = searchParams.get('categoryId') || '';
    const page = Math.max(1, Number(searchParams.get('page')) || 1);

    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('default');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minRate, setMinRate] = useState('');

    const debouncedSearch = useDebounce(search, 500);

    const { data: categories } = useCategories();

    const selectedCategory = categories?.find(
        category => String(category.id) === categoryId
    );

    const changePage = (value) => {

        setSearchParams(previous => {

            const params = new URLSearchParams(previous);

            if (value === 1) {
                params.delete('page');
            } else {
                params.set('page', value);
            }

            return params;
        });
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

    const invalidPrice =
        (minPrice !== '' && Number(minPrice) < 0) ||
        (maxPrice !== '' && Number(maxPrice) < 0) ||
        (minPrice !== '' && maxPrice !== '' &&
            Number(minPrice) > Number(maxPrice));

    const filters = {
        search: debouncedSearch.trim() || undefined,
        minPrice: !invalidPrice && minPrice !== ''
            ? Number(minPrice) : undefined,
        maxPrice: !invalidPrice && maxPrice !== ''
            ? Number(maxPrice) : undefined,
        minRate: minRate !== '' ? Number(minRate) : undefined,
        page: page,
        limit: 12,
        ...sortOptions[sort]
    };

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
                    mb: 3
                }}
            >
                {selectedCategory?.name || 'All Products'}
            </Typography>

            <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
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
                        minWidth: { sm: 200 }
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

            </Box>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    md: '240px minmax(0, 1fr)'
                },
                gap: 3,
                alignItems: 'start'
            }}>

                <Box sx={{
                    bgcolor: 'background.paper',
                    border: '1px solid #D9D2C5',
                    borderRadius: '16px',
                    p: 2.5
                }}>

                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2
                    }}>

                        <Typography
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

                    </Box>

                    <Typography fontWeight={600}>
                        Category
                    </Typography>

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

                        {categories?.map(category => (

                            <FormControlLabel
                                key={category.id}
                                value={String(category.id)}
                                control={<Radio size="small" />}
                                label={category.name}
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
                            onChange={(event) => {
                                setMinPrice(event.target.value);
                                changePage(1);
                            }}
                        />

                        <TextField
                            label="Max"
                            type="number"
                            size="small"
                            fullWidth
                            value={maxPrice}
                            error={invalidPrice}
                            onChange={(event) => {
                                setMaxPrice(event.target.value);
                                changePage(1);
                            }}
                        />

                    </Box>

                    {invalidPrice && (
                        <Typography
                            variant="caption"
                            color="error"
                        >
                            Enter a valid price range.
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

                <Products
                    categoryId={categoryId}
                    filters={filters}
                    title={selectedCategory?.name || 'All Products'}
                    onPageChange={changePage}
                />

            </Box>

        </Container>
    );
}