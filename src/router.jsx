import { createBrowserRouter } from 'react-router';
import MainLayout from './Layouts/MainLayout';
import AuthLayout from './Layouts/AuthLayout';
import Home from './assets/Home/Home';
import Login from './assets/Login/Login';
import Register from './assets/Register/Register';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';

const router = createBrowserRouter([
    {
        path: '/',
        element: <MainLayout />,
        children: [
            {
                index: true,
                element: <Home />
            },
            {
                path: 'shop',
                element: <Shop />
            },
            {
                path: 'products/:id',
                element: <ProductDetails />
            }
        ]
    },
    {
        element: <AuthLayout />,
        children: [
            {
                path: '/login',
                element: <Login />
            },
            {
                path: '/register',
                element: <Register />
            }
        ]
    }
]);

export default router;
