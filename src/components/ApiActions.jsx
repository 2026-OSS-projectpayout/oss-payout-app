import axios from "axios";

const api = axios.create({
    baseURL: "https://6b07a7d858419b87a4387faa.mockapi.io"

});

export const getPayments = (roomId) => api.get(`rooms/${roomId}/payments`);

export const submitPayment = (roomId, payment) => api.post(`rooms/${roomId}/payments`, payment);

export const editPayment = (roomId, paymentId, payment) => api.put(`rooms/${roomId}/payments/${paymentId}`, payment);

export const delPayment = (roomId, paymentId) => api.delete(`rooms/${roomId}/payments/${paymentId}`);

