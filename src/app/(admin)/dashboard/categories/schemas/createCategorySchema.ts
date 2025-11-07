import * as Yup from 'yup';

export const createCategorySchema = Yup.object().shape({
    name: Yup.string()
    .required('Category Name is required')
    .max(100, 'Character limit is 100'),
});