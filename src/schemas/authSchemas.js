import * as yup from 'yup';

export const loginSchema = yup.object({
    email: yup.string()
        .email('Invalid email address')
        .required('Email is required'),

    password: yup.string()
        .required('Password is required'),
});

export const registerSchema = yup.object({
    fullName: yup.string()
        .trim()
        .required('Full name is required'),

    userName: yup.string()
        .trim()
        .required('Username is required'),

    email: yup.string()
        .email('Invalid email address')
        .required('Email is required'),

    phoneNumber: yup.string()
        .trim()
        .required('Phone number is required')
        .matches(/^\+?[\d\s().-]+$/, 'Enter a valid phone number')
        .test('phone-digits', 'Enter a phone number containing digits',
            value => !value || /\d/.test(value)),

    password: yup.string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters')
        .matches(
            /[A-Z]/,
            'Password must contain at least one capital letter'
        ),

    confirmPassword: yup.string()
        .oneOf([yup.ref('password')], 'Passwords must match')
        .required('Confirm your password'),
});

export const forgotPasswordSchema = yup.object({
    email: yup.string()
        .trim()
        .email('Invalid email address')
        .required('Email is required'),
});

export const recoveryCodeSchema = yup.object({
    code: yup.string()
        .trim()
        .required('Recovery code is required')
        .matches(/^[0-9]+$/, 'Enter the code using digits only'),
});

export const resetPasswordSchema = yup.object({
    newPassword: registerSchema.fields.password,
    confirmPassword: yup.string()
        .oneOf([yup.ref('newPassword')], 'Passwords must match')
        .required('Confirm your password'),
});
