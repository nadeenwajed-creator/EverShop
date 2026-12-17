import { createBrowserRouter } from 'react-router';
import MainLayout from './Layouts/MainLayout';
import AuthLayout from './Layouts/AuthLayout';
import Home from './assets/Home/Home';
import Login from './assets/Login/Login';
import Register from './assets/Register/Register';
import PasswordRecovery from './assets/PasswordRecovery/PasswordRecovery';
import ForgotPassword from './assets/PasswordRecovery/ForgotPassword';
import RecoveryCode from './assets/PasswordRecovery/RecoveryCode';
import ResetPassword from './assets/PasswordRecovery/ResetPassword';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';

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
            },
            {
                path: 'cart',
                element: <Cart />
            },
            {
                path: 'checkout',
                element: <Checkout />
            },
            {
                path: 'profile',
                element: <Profile />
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
            },
            {
                path: '/forgot-password',
                element: <PasswordRecovery />,
                children: [
                    { index: true, element: <ForgotPassword /> },
                    { path: 'code', element: <RecoveryCode /> },
                    { path: 'reset', element: <ResetPassword /> }
                ]
            }
        ]
    }
]);

export default router;
