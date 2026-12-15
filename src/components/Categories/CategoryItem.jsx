import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Link } from 'react-router';

export default function CategoryItem({ category }) {

    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: '16px',
                height: '100%',
                borderColor: '#D9D2C5'
            }}
        >

            <CardActionArea
                component={Link}
                to={`/shop?categoryId=${category.id}`}
                sx={{ height: '100%' }}
            >

                <Box sx={{
                    height: { xs: 90, sm: 110, md: 120 },
                    bgcolor: 'background.default',
                    p: 2
                }}>

                    {category.image && (
                        <CardMedia
                            component="img"
                            image={category.image}
                            alt={category.name}
                            sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                            }}
                        />
                    )}

                </Box>

                <CardContent sx={{ textAlign: 'center' }}>

                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                    >
                        {category.name}
                    </Typography>

                </CardContent>

            </CardActionArea>

        </Card>
    );
}