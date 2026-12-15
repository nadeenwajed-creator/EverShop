import Container from '@mui/material/Container';
import Categories from '../../components/Categories/Categories';
import Products from '../../components/Products/Products';

export default function Home() {

    return (
        <Container maxWidth="lg">

            <Categories />

            <Products
                title="Explore Products"
                filters={{ page: 1, limit: 8 }}
            />

        </Container>
    );
}