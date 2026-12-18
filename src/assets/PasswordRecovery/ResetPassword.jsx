import { useTranslation } from '../../stores/useLanguageStore';
import { useState } from 'react';
import { Link, Navigate, useOutletContext } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import { resetPasswordSchema } from '../../schemas/authSchemas';

export default function ResetPassword() {
    const t = useTranslation();
    const { recovery, submitRecovery, busy } = useOutletContext();
    const [showPassword, setShowPassword] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(resetPasswordSchema),
        mode: 'onBlur',
        defaultValues: { newPassword: '', confirmPassword: '' }
    });

    if (!recovery.email) {
        return <Navigate to="/forgot-password" replace state={{ recoveryRestarted: true }} />;
    }
    if (!recovery.code) return <Navigate to="/forgot-password/code" replace />;

    return (
        <Box component="form" noValidate onSubmit={handleSubmit(data => submitRecovery('reset', data))}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
                { name: 'newPassword', label: t("New Password") },
                { name: 'confirmPassword', label: t("Confirm Password") }
            ].map(field => {
                const { ref, ...input } = register(field.name);
                return (
                    <TextField key={field.name} label={t(field.label)}
                        type={showPassword ? 'text' : 'password'} autoComplete="new-password"
                        size="small" fullWidth {...input} inputRef={ref} disabled={busy}
                        error={!!errors[field.name]}
                        helperText={t(errors[field.name]?.message || (field.name === 'newPassword'
                            ? t("At least 8 characters and one capital letter.") : undefined))}
                        slotProps={{ input: { endAdornment: (
                            <InputAdornment position="end">
                                <Button type="button" size="small" onClick={() => setShowPassword(value => !value)}
                                    aria-label={showPassword ? t("Hide passwords") : t("Show passwords")}>
                                    {showPassword ? t("Hide") : t("Show")}
                                </Button>
                            </InputAdornment>
                        ) } }} />
                );
            })}
            <Button type="submit" variant="contained" disableElevation disabled={busy || isSubmitting}
                sx={{ py: 1.2, fontSize: '14px' }}>
                {busy || isSubmitting ? t("Resetting password...") : t("Reset Password")}
            </Button>
            <Button component={Link} to="/forgot-password/code" size="small" disabled={busy}>{t("Change code or request a new one")}</Button>
        </Box>
    );
}
