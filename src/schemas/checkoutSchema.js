import * as yup from 'yup';

export const checkoutSchema = yup.object({
    PaymentMethod: yup.string()
        .required('Select a payment method.')
        .oneOf(['Visa'], 'Select a supported payment method.')
});
