import { useTranslation } from '../../stores/useLanguageStore';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { recoveryCodeSchema } from '../../schemas/authSchemas';

export default function RecoveryCode() {
    const t = useTranslation();
    const navigate = useNavigate();
    const { recovery, setRecovery, submitRecovery, busy, cooldown } = useOutletContext();
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: yupResolver(recoveryCodeSchema),
        mode: 'onBlur',
        defaultValues: { code: recovery.code }
    });
    const { ref, ...codeField } = register('code');

    if (!recovery.email) {
        return <Navigate to="/forgot-password" replace state={{ recoveryRestarted: true }} />;
    }

    const onSubmit = data => {
        if (busy) return;
        setRecovery(current => ({ ...current, code: data.code }));
        navigate('/forgot-password/reset');
    };

    const resendCode = async () => {
        if (await submitRecovery('resend')) reset({ code: '' });
    };

    return (
        <Box>
            <Typography variant="body2" sx={{ mb: 2, overflowWrap: 'anywhere' }}>{t("Check your inbox for")} <bdi>{recovery.email}</bdi>.
            </Typography>
            <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}
                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label={t("Recovery Code")} type="text" autoComplete="one-time-code" size="small" fullWidth
                    {...codeField} inputRef={ref} disabled={busy}
                    error={!!errors.code} helperText={t(errors.code?.message)}
                    slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*' } }} />
                <Button type="submit" variant="contained" disableElevation disabled={busy}
                    sx={{ py: 1.2, fontSize: '14px' }}>{t("Continue")}</Button>
                <Button type="button" size="small" onClick={resendCode} disabled={busy || cooldown > 0}>
                    {busy ? t("Sending code...") : cooldown > 0 ? t('Resend Code in {seconds}s', { seconds: cooldown }) : t("Resend Code")}
                </Button>
                <Button component={Link} to="/forgot-password" size="small" disabled={busy}>{t("Use a different email")}</Button>
            </Box>
        </Box>
    );
}
