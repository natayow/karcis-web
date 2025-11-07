import * as Yup from 'yup';
export const createEventSchema = Yup.object().shape({
    name: Yup.string()
    .required('Name is required')
    .max(100, 'Character limit is 100'),
    description: Yup.string()
    .required('Description is required')
    .max(500, 'Character limit is 500'),
    categoryId: Yup.string()
    .required('Category is required'),
    locationId: Yup.string()
    .required('Location is required'),
    startAt: Yup.date()
    .required('Start date is required')
    .typeError('Start date is required'),
    endAt: Yup.date()
    .required('End date is required')
    .typeError('End date is required')
    .min(
        Yup.ref('startAt'),
        'End date cannot be before start date'
    ),
    basePriceIdr: Yup.number()
    .required('Price is required')
    .min(0, 'Price cannot be negative'),
    totalSeats: Yup.number()
    .required('Total seat is required')
    .min(1, 'Total seat must be at least 1'),
    availableSeats: Yup.number()
    .required('Available seats is required')
    .min(0, 'Available seats cannot be negative')
    .max(
        Yup.ref('totalSeats'),
        'Available seats cannot exceed total seats'
    ),
    isPublished: Yup.boolean(),
    images: Yup.array()
    .of(Yup.mixed())
    .min(1, 'At least one image is required')
    .max(1, 'You can upload a maximum of 1 image'),
});