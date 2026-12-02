import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL

});

export const getRoom = (roomId) => api.get(`rooms/${roomId}`);

export const getPayments = (roomId) => api.get(`rooms/${roomId}/payments`);

export const submitPayment = (roomId, payment) => api.post(`rooms/${roomId}/payments`, payment);

export const putPayment = (roomId, paymentId, payment) => api.put(`rooms/${roomId}/payments/${paymentId}`, payment);

export const delPayment = (roomId, paymentId) => api.delete(`rooms/${roomId}/payments/${paymentId}`);

