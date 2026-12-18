import { useTranslation } from '../../stores/useLanguageStore';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import axios from 'axios';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import { getProfileError } from '../../hooks/useProfile';

export default function AccountForm({ fields, schema, defaultValues, mutation, submitLabel, successMessage, clearOnSuccess = false }) {
    const t = useTranslation();
    const [visible, setVisible] = useState({});
    const [feedback, setFeedback] = useState(null);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(schema), mode: 'onBlur', defaultValues
    });
    const disabled = mutation.busy || isSubmitting;
    const onSubmit = async values => {
        setFeedback(null);
        try {
            await mutation.mutateAsync(values);
            setFeedback({ severity: 'success', message: successMessage });
            reset(clearOnSuccess ? defaultValues : values);
            setVisible({});
        } catch (error) {
            if (!axios.isCancel(error)) setFeedback({ severity: 'error', message: getProfileError(error) });
        } finally {
            mutation.reset();
        }
    };
    return (
        <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 520 }}>
            {feedback && <Alert severity={feedback.severity} sx={{ overflowWrap: 'anywhere' }}>{t(feedback.message)}</Alert>}
            {fields.map(field => {
                const { ref, ...input } = register(field.name);
                return <TextField key={field.name} {...input} inputRef={ref} label={t(field.label)} fullWidth size="small"
                    type={field.password ? visible[field.name] ? 'text' : 'password' : 'email'}
                    autoComplete={field.autoComplete || 'email'} disabled={disabled}
                    error={!!errors[field.name]} helperText={t(errors[field.name]?.message)}
                    slotProps={{ input: { endAdornment: field.password ? (
                        <InputAdornment position="end">
                            <Button type="button" size="small" disabled={disabled}
                                aria-label={`${visible[field.name] ? t("Hide") : t("Show")} ${t(field.label)}`}
                                onClick={() => setVisible(value => ({ ...value, [field.name]: !value[field.name] }))}>
                                {visible[field.name] ? t("Hide") : t("Show")}
                            </Button>
                        </InputAdornment>
                    ) : undefined } }} />;
            })}
            <Button type="submit" variant="contained" disableElevation disabled={disabled} sx={{ alignSelf: 'flex-start', py: 1.2 }}>
                {disabled ? t("Saving...") : t(submitLabel)}
            </Button>
        </Box>
    );
}
