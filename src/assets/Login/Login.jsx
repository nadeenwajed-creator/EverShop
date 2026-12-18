import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import axiosInstance from '../../api/axiosInstance';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';

import { loginSchema } from '../../schemas/authSchemas';
import { useAuthStore } from '../../stores/useAuthStore';

export default function Login() {

    const navigate = useNavigate();
    const location = useLocation();
    const login = useAuthStore(state => state.login);

    const [serverError, setServerError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: yupResolver(loginSchema),
        mode: 'onBlur',
        defaultValues: {
            email: '',
            password: ''
        }
    });

    const { ref: emailRef, ...emailField } = register('email');
    const { ref: passwordRef, ...passwordField } = register('password');

    const onSubmit = async (data) => {

        setServerError('');

        try {
            const response = await axiosInstance.post('/auth/Account/Login', data);

            const token = response.data?.accessToken;

            if (typeof token !== 'string' || !token.trim()) {
                setServerError('Login response did not contain a token.');
                return;
            }

            if (!login(token)) {
                setServerError('Login returned an invalid or expired token. Please sign in again.');
                return;
            }

            navigate('/');

        } catch (error) {
            const status = error.response?.status;
            const responseData = error.response?.data;
            const backendErrors = responseData?.errors;
            const messages = Array.isArray(backendErrors)
                ? backendErrors
                : backendErrors && typeof backendErrors === 'object'
                    ? Object.values(backendErrors).flat()
                    : [typeof responseData === 'string' ? responseData : responseData?.message];
            const message = messages
                .map(item => typeof item === 'string' ? item
                    : typeof item?.description === 'string' ? item.description : item?.message)
                .filter(item => typeof item === 'string' && item.trim()
                    && !item.trim().startsWith('<'))
                .map(item => item.trim())
                .join(' ');

            if (!error.response) {
                setServerError('Unable to connect to the server.');
            } else if (status >= 500) {
                setServerError('Server error. Please try again later.');
            } else if (/confirm.*email|email.*confirm/i.test(message)) {
                setServerError('Please confirm your email before signing in.');
            } else if (status === 429) {
                setServerError('Too many attempts. Please try again later.');
            } else {
                setServerError(message || 'Sign in failed. Please try again.');
            }
        }
    };

    return (
        <Box sx={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            p: { xs: 2, sm: 3, md: 4 }
        }}>

            <Box className="auth-card" sx={{
                width: '100%',
                maxWidth: { xs: 460, sm: 960 },
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr'
                },
                bgcolor: 'background.paper',
                borderRadius: { xs: '16px', md: '24px' },
                overflow: 'hidden',
                boxShadow: '0 4px 24px rgba(16, 62, 71, 0.08)'
            }}>

                <Box sx={{
                    p: { xs: 3, sm: 3, md: 5 },
                    minWidth: 0
                }}>

                    <Box sx={{ mb: 3 }}>
                        <Button
                            component={Link}
                            to="/"
                            size="small"
                            sx={{ p: 0 }}
                        >
                            ← Back to Home
                        </Button>
                    </Box>

                    <Typography variant="overline" sx={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 600,
                        letterSpacing: '1.5px',
                        color: 'text.secondary',
                        mb: 0.5
                    }}>
                        Welcome Back
                    </Typography>

                    <Typography variant="h4" sx={{
                        fontSize: {
                            xs: '23px',
                            sm: '23px',
                            md: '28px'
                        },
                        fontWeight: 700,
                        mb: 3
                    }}>
                        Good to see you again.
                    </Typography>

                    {location.state?.passwordReset === true && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                            Your password has been reset. Sign in with your new password.
                        </Alert>
                    )}

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {serverError}
                        </Alert>
                    )}

                    <Box
                        component="form"
                        noValidate
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2
                        }}
                    >

                        <TextField
                            label="Email Address"
                            type="email"
                            autoComplete="email"
                            size="small"
                            fullWidth
                            {...emailField}
                            inputRef={emailRef}
                            error={!!errors.email}
                            helperText={errors.email?.message}
                        />

                        <TextField
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            size="small"
                            fullWidth
                            {...passwordField}
                            inputRef={passwordRef}
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <Button
                                                type="button"
                                                size="small"
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                            >
                                                {showPassword ? 'Hide' : 'Show'}
                                            </Button>
                                        </InputAdornment>
                                    )
                                }
                            }}
                        />

                        <Button
                            component={Link}
                            to="/forgot-password"
                            size="small"
                            sx={{
                                alignSelf: 'flex-end',
                                p: 0
                            }}
                        >
                            Forgot Password?
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmitting}
                            disableElevation
                            sx={{ py: 1.2, fontSize: '14px' }}
                        >
                            {isSubmitting ? 'Signing in...' : 'Sign In'}
                        </Button>

                    </Box>

                    <Typography variant="body2" sx={{
                        mt: 3,
                        textAlign: 'center',
                        fontSize: '13px'
                    }}>
                        Don't have an account?{' '}

                        <Box
                            component={Link}
                            to="/register"
                            sx={{
                                color: 'primary.main',
                                fontWeight: 600,
                                textDecoration: 'underline'
                            }}
                        >
                            Create Account
                        </Box>
                    </Typography>

                </Box>

                <Box sx={{
                    bgcolor: 'brand.main',
                    color: 'white',
                    display: { xs: 'none', sm: 'flex' },
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    p: { sm: 2, md: 4 },
                    pl: { sm: 5, md: 7 },
                    clipPath:
                        'polygon(10% 0, 100% 0, 100% 100%, 0 100%)'
                }}>

                    <Typography sx={{
                        fontSize: { sm: '23px', md: '30px' },
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <Box component="img" src="/ever-shop.svg" alt="" aria-hidden="true"
                            sx={{ width: { sm: 28, md: 36 }, height: { sm: 28, md: 36 }, flexShrink: 0 }} />
                        EverShop
                    </Typography>

                    <Typography sx={{
                        mt: 1.5,
                        color: 'secondary.main',
                        fontSize: { sm: '9px', md: '10px' },
                        letterSpacing: '2px',
                        fontWeight: 500
                    }}>
                        DISCOVER. SHOP. ENJOY.
                    </Typography>

                    <Typography sx={{
                        fontSize: { sm: '22px', md: '30px' },
                        fontWeight: 600,
                        lineHeight: 1.3,
                        mt: 3,
                        mb: 2
                    }}>
                        Shop smarter.
                        <br />
                        Live better.
                    </Typography>

                    <Typography sx={{
                        fontSize: { sm: '12px', md: '13px' },
                        lineHeight: 1.7,
                        maxWidth: 280,
                        opacity: 0.9
                    }}>
                        Your everyday essentials, all in one place.
                    </Typography>

                </Box>

            </Box>

        </Box>
    );
}
