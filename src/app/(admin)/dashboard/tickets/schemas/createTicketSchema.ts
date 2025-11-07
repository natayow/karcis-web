import * as Yup from 'yup';

export const createTicketSchema = Yup.object().shape({
  eventId: Yup.string()
    .required('Event is required')
    .min(1, 'Please select an event'),
  
  name: Yup.string()
    .required('Ticket name is required')
    .min(2, 'Ticket name must be at least 2 characters')
    .max(100, 'Ticket name must not exceed 100 characters'),
  
  description: Yup.string()
    .required('Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must not exceed 500 characters'),
  
  priceIdr: Yup.number()
    .required('Price is required')
    .min(0, 'Price must be at least 0')
    .max(100000000, 'Price must not exceed 100,000,000 IDR'),
  
  quota: Yup.number()
    .required('Quota is required')
    .min(1, 'Quota must be at least 1')
    .max(10000, 'Quota must not exceed 10,000'),
  
  availableQuota: Yup.number()
    .required('Available quota is required')
    .min(0, 'Available quota must be at least 0')
    .max(Yup.ref('quota'), 'Available quota cannot exceed total quota'),
  
  maxPerOrder: Yup.number()
    .required('Max per order is required')
    .min(1, 'Max per order must be at least 1')
    .max(Yup.ref('quota'), 'Max per order cannot exceed total quota'),
});