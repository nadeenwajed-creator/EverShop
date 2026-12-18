import { useTranslation } from '../stores/useLanguageStore';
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
    const t = useTranslation();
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
            <Typography variant="h4" fontWeight={700} sx={{ fontSize: { xs: 26, md: 34 }, mb: 1 }}>{t("My Account")}</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>{t("Manage your personal information and account settings.")}</Typography>
            {profile.isPending ? <Box sx={{ textAlign: 'center', py: 6 }}><CircularProgress aria-label={t("Loading profile")} /></Box>
                : profile.isError ? <Alert severity="error" sx={{ overflowWrap: 'anywhere' }} action={
                    <Button color="inherit" disabled={profile.isFetching} onClick={() => profile.refetch()}>{t("Retry")}</Button>
                }>{t(getProfileError(profile.error))}</Alert> : (
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '220px minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
                        <Box component="nav" aria-label={t("Account settings")} sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, flexWrap: 'wrap', gap: 1 }}>
                            {Object.entries(sections).map(([key, label]) => <Button key={key} variant={section === key ? 'contained' : 'outlined'}
                                disableElevation disabled={busy} aria-current={section === key ? 'page' : undefined}
                                onClick={() => setSearchParams({ section: key })} sx={{ justifyContent: 'flex-start' }}>{t(label)}</Button>)}
                        </Box>
                        <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'border.main', borderRadius: '16px', p: { xs: 2, md: 3 }, minWidth: 0 }}>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>{t(sections[section])}</Typography>
                            {section === 'personal' && <>
                                <Box sx={{ display: 'grid', gap: 2, mb: 3, overflowWrap: 'anywhere' }}>
                                    {[
                                        ['fullName', t("Full Name")], ['userName', t("Username")], ['phoneNumber', t("Phone Number")], ['city', t("City")]
                                    ].filter(([field]) => profile.data[field]).map(([field, label]) => <Box key={field}>
                                        <Typography variant="body2" color="text.secondary">{t(label)}</Typography>
                                        <Typography>{profile.data[field]}</Typography>
                                    </Box>)}
                                </Box>
                                <AccountForm key={`personal-${sessionId}-${profile.data.email}`} schema={profileSchema} defaultValues={{ email: profile.data.email }}
                                    fields={[{ name: 'email', label: t("Email") }]} mutation={update} submitLabel={t("Update Profile")} successMessage="Profile updated successfully!" />
                            </>}
                            {section === 'orders' && <MyOrders orders={profile.data.orders} onRetry={() => profile.refetch()} isFetching={profile.isFetching} />}
                            {section === 'email' && <>
                                <Typography variant="body2" sx={{ mb: 3, overflowWrap: 'anywhere' }}>{t("Current email:")} {profile.data.email}</Typography>
                                <AccountForm key={`email-${sessionId}`} schema={changeEmailSchema} defaultValues={{ NewEmail: '' }}
                                    fields={[{ name: 'NewEmail', label: t("New Email") }]} mutation={email} submitLabel={t("Change Email")}
                                    clearOnSuccess successMessage="Confirmation email sent. Please confirm your new email address to complete the change. Your current email will remain displayed until the backend confirms the change." />
                            </>}
                            {section === 'password' && <AccountForm key={`password-${sessionId}`} schema={changePasswordSchema}
                                defaultValues={{ CurrentPassword: '', NewPassword: '', ConfirmNewPassword: '' }}
                                fields={[
                                    { name: 'CurrentPassword', label: t("Current Password"), password: true, autoComplete: 'current-password' },
                                    { name: 'NewPassword', label: t("New Password"), password: true, autoComplete: 'new-password' },
                                    { name: 'ConfirmNewPassword', label: t("Confirm New Password"), password: true, autoComplete: 'new-password' }
                                ]} mutation={password} submitLabel={t("Change Password")} clearOnSuccess successMessage="Password changed successfully!" />}
                        </Box>
                    </Box>
                )}
        </Container>
    );
}
