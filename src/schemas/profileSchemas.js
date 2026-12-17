import * as yup from 'yup';
import { registerSchema } from './authSchemas';

const email = yup.string().trim().email('Invalid email address').required('Email is required');

export const profileSchema = yup.object({ email });
export const changeEmailSchema = yup.object({ NewEmail: email });
export const changePasswordSchema = yup.object({
    CurrentPassword: yup.string().required('Current password is required'),
    NewPassword: registerSchema.fields.password,
    ConfirmNewPassword: yup.string().required('Confirm your new password')
        .oneOf([yup.ref('NewPassword')], 'Passwords must match')
});
