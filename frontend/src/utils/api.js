import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const analyzeProfile = data => axios.post(`${API}/analyze`, data).then(r => r.data);
export const getRecord      = id   => axios.get(`${API}/record/${id}`).then(r => r.data);
export const listRecords    = ()   => axios.get(`${API}/records`).then(r => r.data);