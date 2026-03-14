import API from './api';

export const getWorkers = () => API.get('/users/workers');
export const getAddresses = () => API.get('/users/addresses');
export const addAddress = (data) => API.post('/users/addresses', data);
export const updateAddress = (id, data) => API.put(`/users/addresses/${id}`, data);
export const deleteAddress = (id) => API.delete(`/users/addresses/${id}`);
export const setDefaultAddress = (id) => API.put(`/users/addresses/${id}/set-default`);
