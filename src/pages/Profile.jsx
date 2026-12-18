import { Navigate, useSearchParams } from 'react-router';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuthStore } from '../stores/useAuthStore';
import { useProfile, useUpdateProfile, useChangeEmail, useChangePassword, getProfileError } from '../hooks/useProfile';
import { profileSchema, changeEmailSchema, changePasswordSchema } from '../schemas/profileSchemas';
import AccountForm from '../components/Profile/AccountForm';
import MyOrders from '../components/Profile/MyOrders';

export default function Profile() {
    const [searchParams, setSearchParams] = useSearchParams();
    const sections = { personal: 'Personal Information', orders: 'My Orders', email: 'Change Email', password: 'Change Password' };
    const requestedSection = searchParams.get('section');
    const section = Object.hasOwn(sections, requestedSection) ? requestedSection : 'personal';
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const sessionId = useAuthStore(state => state.sessionId);
    const profile = useProfile();
    const update = useUpdateProfile();
    const email = useChangeEmail();
    const password = useChangePassword();
    const busy = update.busy || email.busy || password.busy;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" fontWeight={700} sx={{ fontSize: { xs: 26, md: 34 }, mb: 1 }}>My Account</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>Manage your personal information and account settings.</Typography>
            {profile.isPending ? <Box sx={{ textAlign: 'center', py: 6 }}><CircularProgress aria-label="Loading profile" /></Box>
                : profile.isError ? <Alert severity="error" sx={{ overflowWrap: 'anywhere' }} action={
                    <Button color="inherit" disabled={profile.isFetching} onClick={() => profile.refetch()}>Retry</Button>
                }>{getProfileError(profile.error)}</Alert> : (
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '220px minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
                        <Box component="nav" aria-label="Account settings" sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, flexWrap: 'wrap', gap: 1 }}>
                            {Object.entries(sections).map(([key, label]) => <Button key={key} variant={section === key ? 'contained' : 'outlined'}
                                disableElevation disabled={busy} aria-current={section === key ? 'page' : undefined}
                                onClick={() => setSearchParams({ section: key })} sx={{ justifyContent: 'flex-start' }}>{label}</Button>)}
                        </Box>
                        <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'border.main', borderRadius: '16px', p: { xs: 2, md: 3 }, minWidth: 0 }}>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>{sections[section]}</Typography>
                            {section === 'personal' && <>
                                <Box sx={{ display: 'grid', gap: 2, mb: 3, overflowWrap: 'anywhere' }}>
                                    {[
                                        ['fullName', 'Full Name'], ['userName', 'Username'], ['phoneNumber', 'Phone Number'], ['city', 'City']
                                    ].filter(([field]) => profile.data[field]).map(([field, label]) => <Box key={field}>
                                        <Typography variant="body2" color="text.secondary">{label}</Typography>
                                        <Typography>{profile.data[field]}</Typography>
                                    </Box>)}
                                </Box>
                                <AccountForm key={`personal-${sessionId}-${profile.data.email}`} schema={profileSchema} defaultValues={{ email: profile.data.email }}
                                    fields={[{ name: 'email', label: 'Email' }]} mutation={update} submitLabel="Update Profile" successMessage="Profile updated successfully!" />
                            </>}
                            {section === 'orders' && <MyOrders orders={profile.data.orders} onRetry={() => profile.refetch()} isFetching={profile.isFetching} />}
                            {section === 'email' && <>
                                <Typography variant="body2" sx={{ mb: 3, overflowWrap: 'anywhere' }}>Current email: {profile.data.email}</Typography>
                                <AccountForm key={`email-${sessionId}`} schema={changeEmailSchema} defaultValues={{ NewEmail: '' }}
                                    fields={[{ name: 'NewEmail', label: 'New Email' }]} mutation={email} submitLabel="Change Email"
                                    clearOnSuccess successMessage="Confirmation email sent. Please confirm your new email address to complete the change. Your current email will remain displayed until the backend confirms the change." />
                            </>}
                            {section === 'password' && <AccountForm key={`password-${sessionId}`} schema={changePasswordSchema}
                                defaultValues={{ CurrentPassword: '', NewPassword: '', ConfirmNewPassword: '' }}
                                fields={[
                                    { name: 'CurrentPassword', label: 'Current Password', password: true, autoComplete: 'current-password' },
                                    { name: 'NewPassword', label: 'New Password', password: true, autoComplete: 'new-password' },
                                    { name: 'ConfirmNewPassword', label: 'Confirm New Password', password: true, autoComplete: 'new-password' }
                                ]} mutation={password} submitLabel="Change Password" clearOnSuccess successMessage="Password changed successfully!" />}
                        </Box>
                    </Box>
                )}
        </Container>
    );
}
