import { useState } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import axios from 'axios';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';

import { registerSchema } from '../../schemas/authSchemas';

export default function Register() {

    const [serverError, setServerError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: yupResolver(registerSchema),
        mode: 'onBlur',
        defaultValues: {
            fullName: '',
            userName: '',
            email: '',
            phoneNumber: '',
            password: '',
            confirmPassword: ''
        }
    });

    const fields = [
        { name: 'fullName', label: 'Full Name', type: 'text' },
        { name: 'userName', label: 'Username', type: 'text' },
        { name: 'email', label: 'Email Address', type: 'email' },
        { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
        { name: 'password', label: 'Password', type: 'password' },
        {
            name: 'confirmPassword',
            label: 'Confirm Password',
            type: 'password'
        }
    ];

    const onSubmit = async (data) => {

        setServerError('');
        setSuccess(false);

        const requestData = {
            email: data.email,
            password: data.password,
            userName: data.userName,
            fullName: data.fullName,
            phoneNumber: data.phoneNumber
        };

        try {

            await axios.post(
                'https://knowledgeshop.runasp.net/api/auth/Account/Register',
                requestData,
                {
                    headers: {
                        'Accept-Language': 'en'
                    }
                }
            );

            setSuccess(true);
            reset();

        } catch (error) {

            const status = error.response?.status;
            const responseData = error.response?.data;

            if (!error.response) {
                setServerError('Unable to connect to the server.');
                return;
            }

            if (status >= 500) {
                setServerError('Server error. Please try again later.');
                return;
            }

            let message = 'Registration failed. Please check your information.';

            if (typeof responseData === 'string' &&
                responseData.trim() &&
                !responseData.trim().startsWith('<')) {

                message = responseData;

            } else if (Array.isArray(responseData?.errors)) {

                message = responseData.errors
                    .map(item =>
                        typeof item === 'string'
                            ? item
                            : item.description || item.message
                    )
                    .filter(Boolean)
                    .join(' ') || message;

            } else if (
                responseData?.errors &&
                typeof responseData.errors === 'object'
            ) {

                message = Object.values(responseData.errors)
                    .flat()
                    .map(item =>
                        typeof item === 'string'
                            ? item
                            : item.description || item.message
                    )
                    .filter(Boolean)
                    .join(' ') || message;

            } else if (typeof responseData?.message === 'string') {

                message = responseData.message;

            }

            if (
                (status === 400 || status === 422) &&
                /password/i.test(message)
            ) {
                setError('password', {
                    type: 'server',
                    message: message
                });
            } else {
                setServerError(message);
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

            <Box sx={{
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
                    bgcolor: 'primary.main',
                    color: 'white',
                    display: { xs: 'none', sm: 'flex' },
                    order: { sm: 1 },
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    p: { sm: 2, md: 4 },
                    pr: { sm: 5, md: 7 },
                    clipPath:
                        'polygon(0 0, 90% 0, 100% 100%, 0 100%)'
                }}>

                    <Typography sx={{
                        fontSize: { sm: '23px', md: '30px' },
                        fontWeight: 700
                    }}>
                        PhysioFit
                    </Typography>

                    <Typography sx={{
                        mt: 1.5,
                        color: 'secondary.main',
                        fontSize: { sm: '9px', md: '10px' },
                        letterSpacing: '2px',
                        fontWeight: 500
                    }}>
                        MOVE. RECOVER. THRIVE.
                    </Typography>

                    <Typography sx={{
                        fontSize: { sm: '22px', md: '30px' },
                        fontWeight: 600,
                        lineHeight: 1.3,
                        mt: 3,
                        mb: 2
                    }}>
                        Your journey
                        <br />
                        starts here.
                    </Typography>

                    <Typography sx={{
                        fontSize: { sm: '12px', md: '13px' },
                        lineHeight: 1.7,
                        maxWidth: 280,
                        opacity: 0.9
                    }}>
                        Discover a better way to move,
                        recover and feel stronger.
                    </Typography>

                </Box>

                <Box sx={{
                    p: { xs: 3, sm: 3, md: 5 },
                    minWidth: 0,
                    order: { xs: 1, sm: 2 }
                }}>

                    <Box sx={{ mb: 2 }}>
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
                        Join PhysioFit
                    </Typography>

                    <Typography variant="h4" sx={{
                        fontSize: {
                            xs: '23px',
                            sm: '23px',
                            md: '28px'
                        },
                        fontWeight: 700,
                        mb: 2.5
                    }}>
                        Create your account.
                    </Typography>

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {serverError}
                        </Alert>
                    )}

                    {success && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                            Account created successfully.
                            You can now sign in.
                        </Alert>
                    )}

                    <Box
                        component="form"
                        noValidate
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5
                        }}
                    >

                        {fields.map((field) => {

                            const { ref, ...input } =
                                register(field.name);

                            return (

                                <TextField
                                    key={field.name}
                                    label={field.label}
                                    type={
                                        field.type === 'password'
                                        && showPassword
                                            ? 'text'
                                            : field.type
                                    }
                                    size="small"
                                    fullWidth
                                    {...input}
                                    inputRef={ref}
                                    error={!!errors[field.name]}
                                    helperText={
                                        errors[field.name]?.message
                                        || (
                                            field.name === 'password'
                                                ? 'At least 8 characters and one capital letter.'
                                                : undefined
                                        )
                                    }
                                    slotProps={
                                        field.name === 'password'
                                            ? {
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
                                                                {showPassword
                                                                    ? 'Hide'
                                                                    : 'Show'}
                                                            </Button>

                                                        </InputAdornment>
                                                    )
                                                }
                                            }
                                            : {}
                                    }
                                />

                            );

                        })}

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmitting || success}
                            disableElevation
                            sx={{
                                py: 1.2,
                                mt: 0.5,
                                fontSize: '14px'
                            }}
                        >
                            {isSubmitting
                                ? 'Creating account...'
                                : 'Create Account'}
                        </Button>

                    </Box>

                    <Typography variant="body2" sx={{
                        mt: 2.5,
                        textAlign: 'center',
                        fontSize: '13px'
                    }}>
                        Already have an account?{' '}

                        <Box
                            component={Link}
                            to="/login"
                            sx={{
                                color: 'primary.main',
                                fontWeight: 600,
                                textDecoration: 'underline'
                            }}
                        >
                            Sign In
                        </Box>

                    </Typography>

                </Box>

            </Box>

        </Box>

    );
}