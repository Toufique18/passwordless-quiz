"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useRouter } from "next/navigation";
import * as api from "@/lib/api";
import type { User, QuizStats } from "@/lib/api";

export type { User, QuizStats };

// ─── Context Type ─────────────────────────────────────────────────────────────

export interface AuthContextType {
    /** Authenticated user object (null when not logged in) */
    user: User | null;
    /** Current access token */
    accessToken: string | null;
    /** True while hydrating auth state from storage */
    isLoading: boolean;
    /** Shorthand: !!user && !!accessToken */
    isAuthenticated: boolean;
    /** Call after a successful login/register verify to persist tokens */
    setAuthTokens: (access: string, refresh?: string, user: User) => void;
    /** Log out: clears tokens + redirects to /login */
    logout: () => Promise<void>;
    /** Re-fetch /auth/me and update user state */
    refreshUser: () => Promise<void>;
    /** Patch user state locally without a network call */
    patchUser: (updates: Partial<User>) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | null>(null);

// ─── Token Storage Helpers ────────────────────────────────────────────────────

const ACCESS_KEY = "qm_access";
const COOKIE_NAME = "qm_access";
const SEVEN_DAYS = 7 * 24 * 60 * 60;

function persist(access: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem('auth_token', access);
    // Cookie is read by middleware for server-side route protection
    document.cookie = `${COOKIE_NAME}=${access}; path=/; max-age=${SEVEN_DAYS}; SameSite=Strict`;
}

function wipe() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem('auth_token');
    document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT`;
}

function readAccess() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_KEY);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // ── Helpers ──────────────────────────────────────────────────────────────

    const applyTokens = useCallback((access: string, u: User) => {
        persist(access);
        setAccessToken(access);
        setUser(u);
    }, []);

    const clearAuth = useCallback(() => {
        wipe();
        setAccessToken(null);
        setUser(null);
    }, []);

    const fetchUserWithToken = useCallback(
        async (token: string): Promise<User | null> => {
            try {
                const res = await api.getMe(token);
                return res.success ? res.user : null;
            } catch {
                return null;
            }
        },
        []
    );

    // ── Public API ────────────────────────────────────────────────────────────

    const setAuthTokens: AuthContextType["setAuthTokens"] = useCallback(
        (access, _refresh, u) => {
            applyTokens(access, u);
        },
        [applyTokens]
    );

    const logout: AuthContextType["logout"] = useCallback(async () => {
        const token = readAccess();
        if (token) {
            try {
                await api.logout(token);
            } catch {
                /* best-effort */
            }
        }
        clearAuth();
        router.push("/login");
    }, [clearAuth, router]);

    const refreshUser: AuthContextType["refreshUser"] = useCallback(async () => {
        const token = readAccess();
        if (!token) return;

        const u = await fetchUserWithToken(token);
        if (u) {
            setUser(u);
            setAccessToken(token);
        } else {
            clearAuth();
        }
    }, [fetchUserWithToken, clearAuth]);

    const patchUser: AuthContextType["patchUser"] = useCallback((updates) => {
        setUser((prev) => (prev ? { ...prev, ...updates } : prev));
    }, []);

    // ── Init ──────────────────────────────────────────────────────────────────

    useEffect(() => {
        const init = async () => {
            let token = readAccess();

            if (!token) {
                setIsLoading(false);
                return;
            }

            let u = await fetchUserWithToken(token);

            if (!u) {
                // Access token expired or invalid
            }

            if (u && token) {
                setAccessToken(token);
                setUser(u);
            } else {
                wipe(); // Clear stale / invalid tokens
            }

            setIsLoading(false);
        };

        init();
    }, [fetchUserWithToken]);

    // ─── Render ───────────────────────────────────────────────────────────────

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isLoading,
                isAuthenticated: !!user && !!accessToken,
                setAuthTokens,
                logout,
                refreshUser,
                patchUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be called inside <AuthProvider>");
    return ctx;
}