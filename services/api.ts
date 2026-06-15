import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.quizapp.space/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
    (config) => {
        // Get token from localStorage directly
        const token = localStorage.getItem('auth_token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor - Handle token expiration
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            // Clear auth data
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth-storage');

            // Redirect to login if not already there
            if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
                toast.error('Session expired. Please login again.');
                window.location.href = '/login';
            }

            return Promise.reject(error);
        }

        // Handle other errors
        const message = error.response?.data?.message || error.message || 'An error occurred';

        // Don't show toast for 401 errors (handled above)
        if (error.response?.status !== 401) {
            // Don't show toast for network errors when offline
            if (!error.message?.includes('Network Error')) {
                toast.error(message);
            }
        }

        return Promise.reject(error);
    }
);

export default api;