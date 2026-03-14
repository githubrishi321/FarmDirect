import API from './api';

// createProduct and updateProduct now accept FormData (for image upload)

// Supports ?search=&category=&page=&limit= for server-side search + pagination
export const getAllProducts = (params = {}) => API.get('/products', { params });
export const getAllProductsFiltered = (params) => API.get('/products', { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const getMyProducts = (params = {}) => API.get('/products/my-products', { params });
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const getStats = () => API.get('/stats');

export const createProduct = (formData) =>
    API.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export const updateProduct = (id, formData) =>
    API.put(`/products/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
