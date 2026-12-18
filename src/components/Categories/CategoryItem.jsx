import { useTranslation } from '../../stores/useLanguageStore';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Link } from 'react-router';

export default function CategoryItem({ category }) {
    const t = useTranslation();

    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: '16px',
                height: '100%',
                minWidth: 0,
                borderColor: 'border.main',
                transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                '@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)': {
                    '&:hover': { transform: 'translateY(-2px)', boxShadow: 2 }
                },
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
            }}
        >

            <CardActionArea
                component={Link}
                to={`/shop?categoryId=${category.id}`}
                sx={{ height: '100%', '&.Mui-focusVisible': { outlineOffset: -2 } }}
            >

                <Box sx={{
                    height: { xs: 70, sm: 80, md: 90 },
                    bgcolor: 'background.paper',
                    p: { xs: 1.25, sm: 1.5 }
                }}>

                        <CardMedia
                            component="img"
                            image={category.image || '/ever-shop.svg'}
                            alt={category.image ? category.name : t("No image available")}
                            onError={(event) => {
                                if (event.currentTarget.getAttribute('src') !== '/ever-shop.svg') {
                                    event.currentTarget.src = '/ever-shop.svg';
                                }
                            }}
                            sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                            }}
                        />

                </Box>

                <CardContent sx={{ textAlign: 'center', p: { xs: 1, sm: 1.5 },
                    '&:last-child': { pb: { xs: 1, sm: 1.5 } } }}>

                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ overflowWrap: 'anywhere', fontSize: { xs: 13, sm: 14 }, lineHeight: 1.4 }}
                    >
                        {category.name}
                    </Typography>

                </CardContent>

            </CardActionArea>

        </Card>
    );
}
