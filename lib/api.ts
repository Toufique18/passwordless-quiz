/**
 * QuizMaster API Client
 * Base URL: NEXT_PUBLIC_API_URL  (e.g. http://localhost:3000/api/v1)
 *
 * All requests that need auth accept the access token as a parameter.
 * The token comes from AuthContext and is never hard-coded.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

// ─── Generic request helper ───────────────────────────────────────────────────

export interface APIError {
    message: string;
    code?: string;
    status: number;
    remainingAttempts?: number;
    remainingSeconds?: number;
    blocked?: boolean;
    field?: string;
}

async function req<T = any>(
    path: string,
    init: RequestInit = {},
    token?: string | null
): Promise<T> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers as Record<string, string>),
    };

    const res = await fetch(`${BASE}${path}`, { ...init, headers });
    const json = await res.json();

    if (!res.ok) {
        const err: APIError = {
            message: json.message ?? "Request failed",
            code: json.code,
            status: res.status,
            remainingAttempts: json.remainingAttempts,
            remainingSeconds: json.remainingSeconds,
            blocked: json.blocked,
            field: json.field,
        };
        throw err;
    }

    return json as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface RegisterInitiatePayload {
    email: string;
    username: string;
    name?: string;
    phoneNumber?: string;
}

export interface RegisterInitiateResponse {
    success: boolean;
    message: string;
    email: string;
    expiryMinutes: number;
}

export const registerInitiate = (data: RegisterInitiatePayload) =>
    req<RegisterInitiateResponse>("/auth/register/initiate", {
        method: "POST",
        body: JSON.stringify(data),
    });

export interface RegisterVerifyResponse {
    success: boolean;
    message: string;
    user: {
        id: string;
        email: string;
        username: string;
        name: string;
        createdAt: string;
    };
}

export const registerVerify = (email: string, otp: string) =>
    req<RegisterVerifyResponse>("/auth/register/verify", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
    });

export const registerResendOTP = (email: string) =>
    req("/auth/register/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
    });

// ─── Login ────────────────────────────────────────────────────────────────────

export interface LoginInitiateResponse {
    success: boolean;
    method?: "email" | "authenticator";
    requiresAuthenticator?: boolean;
    message: string;
    identifier: string;
    expiryMinutes?: number;
    availableMethods?: {
        type: "email" | "authenticator" | "backup";
        requiresOTP: boolean;
        description: string;
    }[];
}

export const loginInitiate = (identifier: string) =>
    req<LoginInitiateResponse>("/auth/login/request-otp", {
        method: "POST",
        body: JSON.stringify({ identifier }),
    });

export interface LoginVerifyResponse {
    success: boolean;
    message: string;
    token: string;
    refreshToken?: string;
    user: {
        id: string;
        email: string;
        username: string;
        name: string;
        lastLogin: string;
        loginCount: number;
    };
}

export const loginVerifyEmail = (identifier: string, otp: string) =>
    req<LoginVerifyResponse>("/auth/login/verify-otp", {
        method: "POST",
        body: JSON.stringify({ identifier, otp }),
    });

export const loginVerifyAuthenticator = (identifier: string, totpCode: string) =>
    req<LoginVerifyResponse>("/auth/login/verify-authenticator", {
        method: "POST",
        body: JSON.stringify({ identifier, totpCode }),
    });

// ─── Session ──────────────────────────────────────────────────────────────────

export interface RefreshTokenResponse {
    success: boolean;
    accessToken: string;
}

export const refreshAccessToken = (refreshToken: string) =>
    req<RefreshTokenResponse>("/auth/refresh-token", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
    });

// ─── User ─────────────────────────────────────────────────────────────────────

export interface QuizStats {
    totalQuizzesTaken: number;
    totalQuestionsAnswered: number;
    totalCorrectAnswers: number;
    totalWrongAnswers: number;
    totalMarksObtained: number;
    totalMaxMarks: number;
    averagePercentage: number;
    bestPercentage: number;
    quizzesPassed: number;
    quizzesFailed: number;
}

export interface User {
    _id: string;
    id?: string;
    email: string;
    username: string;
    name: string;
    phoneNumber?: string;
    country?: string;
    countryCode?: string;
    isEmailVerified: boolean;
    isActive: boolean;
    totpEnabled: boolean;
    authPreferences?: {
        primaryMethod: "email" | "authenticator";
        allowEmailOTP: boolean;
        allowAuthenticator: boolean;
    };
    quizStats?: QuizStats;
    lastLogin?: string;
    loginCount?: number;
    createdAt?: string;
}

export interface GetMeResponse {
    success: boolean;
    user: User;
}

export const getMe = (token: string) =>
    req<GetMeResponse>("/auth/me", {}, token);

export const updateProfile = (
    data: { name?: string; phoneNumber?: string; country?: string; countryCode?: string },
    token: string
) =>
    req<{ success: boolean; message: string; user: User }>("/auth/profile", {
        method: "PUT",
        body: JSON.stringify(data),
    }, token);

export const logout = (token: string) =>
    req("/auth/logout", { method: "POST" }, token);

export const logoutAll = (token: string) =>
    req("/auth/logout-all", { method: "POST" }, token);

export const deactivateAccount = (token: string) =>
    req("/auth/account", { method: "DELETE" }, token);

// ─── TOTP ─────────────────────────────────────────────────────────────────────

export interface EnableTOTPResponse {
    success: boolean;
    message: string;
    data: {
        secret: string;
        qrCode: string; // base64 data URL
        backupCodes: string[];
        instructions: {
            step1: string;
            step2: string;
            step3: string;
        };
    };
}

export const enableTOTP = (token: string) =>
    req<EnableTOTPResponse>("/auth/totp/enable", { method: "POST" }, token);

export const verifyEnableTOTP = (totpCode: string, token: string) =>
    req("/auth/totp/verify-enable", {
        method: "POST",
        body: JSON.stringify({ totpCode }),
    }, token);

export const disableTOTP = (totpCode: string, token: string) =>
    req("/auth/totp/disable", {
        method: "POST",
        body: JSON.stringify({ totpCode }),
    }, token);

export const generateBackupCodes = (totpCode: string, token: string) =>
    req("/auth/totp/generate-backup-codes", {
        method: "POST",
        body: JSON.stringify({ totpCode }),
    }, token);

export const getAuthMethods = (identifier: string) =>
    req(`/auth/totp/methods?identifier=${encodeURIComponent(identifier)}`);

// ─── Quiz ─────────────────────────────────────────────────────────────────────

export interface QuizListItem {
    quiz_code: string;
    type: "PRACTICE" | "MOCK_EXAM";
    status: "IN_PROCESS" | "SCHEDULED" | "RESULT_AWAITING" | "CANCELLED" | "COMPLETED" | "DISQUALIFIED";
    result: "PASS" | "FAIL" | "AWAITING";
    percentage: number;
    achieved_marks: number;
    max_marks: number;
    started_at: string;
    completed_at?: string;
}

export interface QuizHistoryResponse {
    success: boolean;
    quizzes: QuizListItem[];
    total: number;
    limit: number;
    offset: number;
}

export const getUserQuizHistory = (token: string, limit = 20, offset = 0) =>
    req<QuizHistoryResponse>(
        `/quiz/user/history?limit=${limit}&offset=${offset}`,
        {},
        token
    );

export interface StartQuizResponse {
    success: boolean;
    message: string;
    quiz: {
        quiz_code: string;
        type: string;
        total_questions: number;
        max_marks: number;
        passing_percentage: number;
        started_at: string;
    };
}

export const startQuiz = (
    data: {
        type: "PRACTICE" | "MOCK_EXAM";
        category?: string[];
        total_questions: number;
        passing_percentage?: number;
    },
    token: string
) =>
    req<StartQuizResponse>("/quiz/start", {
        method: "POST",
        body: JSON.stringify(data),
    }, token);

export const getQuizResult = (quizCode: string, token: string) =>
    req(`/quiz/${quizCode}/result`, {}, token);

// ─── Leaderboard ──────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
    rank: number;
    user_id: string;
    username: string;
    name: string;
    country: string;
    countryCode?: string;
    totalQuizzes: number;
    totalMarksObtained: number;
    totalMaxMarks: number;
    averagePercentage: number;
    bestPercentage: number;
    totalCorrectAnswers: number;
    totalQuestions: number;
    accuracy: number;
}

export interface LeaderboardResponse {
    success: boolean;
    leaderboard: {
        scope: "global" | "regional";
        filter: string;
        country?: string;
        totalParticipants: number;
        leaderboard: LeaderboardEntry[];
        generatedAt: string;
    };
}

export const getLeaderboard = (
    params: {
        scope?: "global" | "regional";
        filter?: "all" | "24h" | "weekly" | "monthly";
        limit?: number;
        country?: string;
    } = {},
    token?: string
) => {
    const qs = new URLSearchParams();
    if (params.scope) qs.set("scope", params.scope);
    if (params.filter) qs.set("filter", params.filter);
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.country) qs.set("country", params.country);
    return req<LeaderboardResponse>(`/leaderboard?${qs.toString()}`, {}, token);
};

export interface UserStatsResponse {
    success: boolean;
    stats: {
        user: { id: string; username: string; name: string; country: string };
        statistics: QuizStats;
        ranks: {
            global: number | string;
            weekly: number | string;
            monthly: number | string;
            regional: number | string;
        };
        topPercentile: string;
    };
}

export const getUserStats = (token: string) =>
    req<UserStatsResponse>("/leaderboard/my-stats", {}, token);

export const getUserRank = (
    token: string,
    scope: "global" | "regional" = "global",
    filter: string = "all"
) => req(`/leaderboard/my-rank?scope=${scope}&filter=${filter}`, {}, token);

export const updateUserCountry = (
    country: string,
    countryCode: string,
    token: string
) =>
    req("/leaderboard/update-country", {
        method: "PUT",
        body: JSON.stringify({ country, countryCode }),
    }, token);