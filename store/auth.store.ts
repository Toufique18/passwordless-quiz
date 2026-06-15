import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '@/types';
import { authService } from '@/services/auth.service';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    requestOTP: (identifier: string) => Promise<{ success: boolean; message: string }>;
    verifyOTP: (identifier: string, otp: string) => Promise<boolean>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    hydrate: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: true,

            setUser: (user) => set({ user }),

            setToken: (token) => {
                if (token) {
                    localStorage.setItem('auth_token', token);
                } else {
                    localStorage.removeItem('auth_token');
                }
                set({ token, isAuthenticated: !!token });
            },

            requestOTP: async (identifier) => {
                try {
                    const response = await authService.initiateLogin(identifier);
                    return {
                        success: response.success,
                        message: response.message
                    };
                } catch (error: any) {
                    console.error('Request OTP error:', error);
                    return {
                        success: false,
                        message: error.response?.data?.message || 'Failed to send OTP'
                    };
                }
            },

            verifyOTP: async (identifier, otp) => {
                try {
                    const response = await authService.verifyLoginOTP(identifier, otp);

                    if (response.success && response.token && response.user) {
                        // Save to both store and localStorage
                        localStorage.setItem('auth_token', response.token);
                        set({
                            user: response.user,
                            token: response.token,
                            isAuthenticated: true
                        });
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error('Verify OTP error:', error);
                    return false;
                }
            },

            logout: async () => {
                await authService.logout();
                localStorage.removeItem('auth_token');
                localStorage.removeItem('auth-storage');
                set({ user: null, token: null, isAuthenticated: false });
            },

            checkAuth: async () => {
                set({ isLoading: true });
                try {
                    // Check localStorage for token
                    const token = localStorage.getItem('auth_token');

                    if (token) {
                        // Verify token by fetching user
                        const user = await authService.getCurrentUser();
                        set({
                            user,
                            token,
                            isAuthenticated: true,
                            isLoading: false
                        });
                    } else {
                        set({
                            user: null,
                            token: null,
                            isAuthenticated: false,
                            isLoading: false
                        });
                    }
                } catch (error: any) {
                    console.error('Check auth error:', error);
                    // If token is invalid, clear everything
                    if (error.response?.status === 401) {
                        localStorage.removeItem('auth_token');
                        localStorage.removeItem('auth-storage');
                        set({
                            user: null,
                            token: null,
                            isAuthenticated: false,
                            isLoading: false
                        });
                    } else {
                        set({ isLoading: false });
                    }
                }
            },

            hydrate: () => {
                // Rehydrate from localStorage on app start
                const token = localStorage.getItem('auth_token');
                if (token) {
                    set({ token, isAuthenticated: true });
                    get().checkAuth();
                } else {
                    set({ isLoading: false });
                }
            },
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated
            }),
            onRehydrateStorage: () => (state) => {
                console.log('Rehydrated auth state:', state);
            },
        }
    )
);