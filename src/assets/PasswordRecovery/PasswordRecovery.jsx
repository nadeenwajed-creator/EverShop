import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import axiosInstance from '../../api/axiosInstance';
import { getRecoveryError } from './recoveryErrors';

const screens = {
    'forgot-password': { title: 'Forgot your password?', description: 'Enter your email to request a password recovery code.' },
    code: { title: 'Enter your recovery code.', description: 'Enter the code from your email. It will be checked when you reset your password.' },
    reset: { title: 'Choose a new password.', description: 'Your code and new password will be submitted together to reset your password.' }
};

export default function PasswordRecovery() {
    const navigate = useNavigate();
    const location = useLocation();
    const [recovery, setRecovery] = useState({ email: '', code: '' });
    const [requestKey, setRequestKey] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [cooldown, setCooldown] = useState(0);
    const requestRef = useRef(null);
    const busy = requestKey === location.key;
    const screen = screens[location.pathname.split('/').filter(Boolean).at(-1)] || screens['forgot-password'];

    useEffect(() => () => {
        requestRef.current?.abort();
        requestRef.current = null;
    }, [location.key]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timeout = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
        return () => clearTimeout(timeout);
    }, [cooldown]);

    const submitRecovery = async (action, values = {}) => {
        if (requestRef.current || (action === 'resend' && cooldown > 0)) return false;

        const controller = new AbortController();
        requestRef.current = controller;
        setRequestKey(location.key);
        setFeedback(null);

        try {
            if (action === 'reset') {
                await axiosInstance.patch('/auth/Account/ResetPassword', {
                    code: recovery.code,
                    newPassword: values.newPassword,
                    email: recovery.email
                }, { signal: controller.signal });
            } else {
                await axiosInstance.post('/auth/Account/SendCode', {
                    email: action === 'send' ? values.email : recovery.email
                }, { signal: controller.signal });
            }

            if (controller.signal.aborted) return false;

            if (action === 'reset') {
                setRecovery({ email: '', code: '' });
                navigate('/login', { replace: true, state: { passwordReset: true } });
            } else {
                setRecovery({ email: action === 'send' ? values.email : recovery.email, code: '' });
                setCooldown(30);
                if (action === 'send') {
                    navigate('/forgot-password/code');
                } else {
                    setFeedback({ key: location.key, severity: 'success', message: 'A new recovery code was requested. Check your email.' });
                }
            }

            return true;
        } catch (error) {
            if (!controller.signal.aborted) {
                setFeedback({
                    key: location.key,
                    severity: 'error',
                    message: getRecoveryError(error, action === 'reset'
                        ? 'Unable to reset your password. Your code may be invalid or expired. Request a new code and try again.'
                        : 'Unable to request a recovery code. Please try again.')
                });
            }
            return false;
        } finally {
            if (requestRef.current === controller) {
                requestRef.current = null;
                setRequestKey(null);
            }
        }
    };

    return (
        <Box sx={{
            minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxSizing: 'border-box', p: { xs: 2, sm: 3, md: 4 }
        }}>
            <Box sx={{
                width: '100%', maxWidth: { xs: 460, sm: 960 }, display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, bgcolor: 'background.paper',
                borderRadius: { xs: '16px', md: '24px' }, overflow: 'hidden',
                boxShadow: '0 4px 24px rgba(16, 62, 71, 0.08)'
            }}>
                <Box sx={{ p: { xs: 3, sm: 3, md: 5 }, minWidth: 0 }}>
                    <Box sx={{ mb: 3 }}>
                        <Button component={Link} to="/login" size="small" sx={{ p: 0 }}>
                            {'\u2190'} Back to Sign In
                        </Button>
                    </Box>
                    <Typography variant="overline" sx={{
                        display: 'block', fontSize: '11px', fontWeight: 600, letterSpacing: '1.5px',
                        color: 'text.secondary', mb: 0.5
                    }}>
                        Password Recovery
                    </Typography>
                    <Typography variant="h4" sx={{
                        fontSize: { xs: '23px', sm: '23px', md: '28px' }, fontWeight: 700, mb: 3
                    }}>
                        {screen.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 3 }}>
                        {screen.description}
                    </Typography>
                    {feedback?.key === location.key && (
                        <Alert severity={feedback.severity} sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                            {feedback.message}
                        </Alert>
                    )}
                    {location.state?.recoveryRestarted && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            Enter your email to start a new recovery request.
                        </Alert>
                    )}
                    <Outlet context={{ recovery, setRecovery, submitRecovery, busy, cooldown }} />
                </Box>
                <Box sx={{
                    bgcolor: 'primary.main', color: 'white', display: { xs: 'none', sm: 'flex' },
                    flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
                    p: { sm: 2, md: 4 }, pl: { sm: 5, md: 7 },
                    clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0 100%)'
                }}>
                    <Typography sx={{
                        fontSize: { sm: '23px', md: '30px' }, fontWeight: 700,
                        display: 'inline-flex', alignItems: 'center', gap: 1
                    }}>
                        <Box component="img" src="/ever-shop.svg" alt="" aria-hidden="true"
                            sx={{ width: { sm: 28, md: 36 }, height: { sm: 28, md: 36 }, flexShrink: 0 }} />
                        EverShop
                    </Typography>
                    <Typography sx={{
                        mt: 1.5, color: 'secondary.main', fontSize: { sm: '9px', md: '10px' },
                        letterSpacing: '2px', fontWeight: 500
                    }}>
                        DISCOVER. SHOP. ENJOY.
                    </Typography>
                    <Typography sx={{
                        fontSize: { sm: '22px', md: '30px' }, fontWeight: 600, lineHeight: 1.3, mt: 3, mb: 2
                    }}>
                        Shop smarter.<br />Live better.
                    </Typography>
                    <Typography sx={{
                        fontSize: { sm: '12px', md: '13px' }, lineHeight: 1.7, maxWidth: 280, opacity: 0.9
                    }}>
                        Your everyday essentials, all in one place.
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}
