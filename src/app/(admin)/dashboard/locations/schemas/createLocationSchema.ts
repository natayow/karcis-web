import * as Yup from 'yup';
export const createLocationSchema = Yup.object().shape({
    city: Yup.string()
    .required('City is required')
    .max(100, 'Character limit is 100'),
    address: Yup.string()
    .required('Address is required')
    .max(250, 'Character limit is 250'),
    country: Yup.string()
    .required('Country is required')
    .max(100, 'Character limit is 100'),
});