import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Automatically add the token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ghost_coach_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});