import API from './api';

export const placeOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my-orders');
export const getFarmerOrders = () => API.get('/orders/farmer-orders');
export const getWorkerOrders = () => API.get('/orders/worker-orders');
export const acceptOrder = (id) => API.put(`/orders/${id}/accept`);
export const assignWorker = (id, workerId) => API.put(`/orders/${id}/assign-worker`, { workerId });
export const markDelivered = (id) => API.put(`/orders/${id}/deliver`);
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`);
