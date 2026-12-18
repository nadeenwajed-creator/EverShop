import { useTranslation } from '../../stores/useLanguageStore';
import { useOutletContext } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { forgotPasswordSchema } from '../../schemas/authSchemas';

export default function ForgotPassword() {
    const t = useTranslation();
    const { recovery, submitRecovery, busy } = useOutletContext();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(forgotPasswordSchema),
        mode: 'onBlur',
        defaultValues: { email: recovery.email }
    });
    const { ref, ...emailField } = register('email');

    return (
        <Box component="form" noValidate onSubmit={handleSubmit(data => submitRecovery('send', data))}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label={t("Email Address")} type="email" autoComplete="email" size="small" fullWidth
                {...emailField} inputRef={ref} disabled={busy}
                error={!!errors.email} helperText={t(errors.email?.message)} />
            <Button type="submit" variant="contained" disableElevation disabled={busy || isSubmitting}
                sx={{ py: 1.2, fontSize: '14px' }}>
                {busy || isSubmitting ? t("Sending code...") : t("Send Code")}
            </Button>
        </Box>
    );
}
