import API from './api';

export const getProductReviews = (productId) => API.get(`/reviews/product/${productId}`);
export const submitReview = (data) => API.post('/reviews', data);
export const checkReview = (orderId) => API.get(`/reviews/check/${orderId}`);
export const getFarmerSummary = () => API.get('/reviews/farmer-summary');
export const getWorkerSummary = () => API.get('/reviews/worker-summary');

// Single request for rating averages of multiple products at once
export const getBatchAverages = (ids) => API.get(`/reviews/batch-averages?ids=${ids.join(',')}`);
