import api from './api';
import { AuthResponse, User, LoginInitiateResponse } from '@/types';

export const authService = {
    // Registration
    async initiateRegistration(email: string, username: string, name?: string): Promise<AuthResponse> {
        const response = await api.post('/auth/register/initiate', { email, username, name });
        return response.data;
    },

    async verifyRegistration(email: string, otp: string): Promise<AuthResponse> {
        const response = await api.post('/auth/register/verify', { email, otp });
        return response.data;
    },

    async resendRegistrationOTP(email: string): Promise<AuthResponse> {
        const response = await api.post('/auth/register/resend-otp', { email });
        return response.data;
    },

    // Login - Step 1: Request OTP
    async initiateLogin(identifier: string): Promise<LoginInitiateResponse> {
        const response = await api.post('/auth/login/request-otp', { identifier });
        return response.data;
    },

    // Login - Step 2: Verify OTP and get token
    async verifyLoginOTP(identifier: string, otp: string): Promise<AuthResponse> {
        const response = await api.post('/auth/login/verify-otp', { identifier, otp });
        if (response.data.token) {
            // Store token in localStorage immediately
            localStorage.setItem('auth_token', response.data.token);
        }
        return response.data;
    },

    async getCurrentUser(): Promise<User> {
        const response = await api.get('/auth/me');
        return response.data.user;
    },

    async updateProfile(name?: string, phoneNumber?: string): Promise<User> {
        const response = await api.put('/auth/profile', { name, phoneNumber });
        return response.data.user;
    },

    async logout(): Promise<void> {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            // Always clear local storage
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth-storage');
        }
    },

    async logoutAllDevices(): Promise<void> {
        try {
            await api.post('/auth/logout-all');
        } catch (error) {
            console.error('Logout all devices error:', error);
        } finally {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth-storage');
        }
    },

    async enableTOTP(): Promise<{ secret: string; qrCode: string; backupCodes: string[] }> {
        const response = await api.post('/auth/totp/enable');
        return response.data.data;
    },

    async verifyAndEnableTOTP(totpCode: string): Promise<void> {
        await api.post('/auth/totp/verify-enable', { totpCode });
    },

    async disableTOTP(totpCode: string): Promise<void> {
        await api.post('/auth/totp/disable', { totpCode });
    },

    async updateCountry(country: string, countryCode: string): Promise<void> {
        await api.put('/leaderboard/update-country', { country, countryCode });
    },
};