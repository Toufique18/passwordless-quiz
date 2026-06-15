"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    ArrowRight,
    Loader2,
    AlertCircle,
    Mail,
    ShieldCheck,
    RefreshCw,
    Eye,
    EyeOff,
    CheckCircle2,
} from "lucide-react";
import * as api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

// ─── OTP Input Component ──────────────────────────────────────────────────────

function OTPInput({
    length,
    value,
    onChange,
    disabled,
    numeric,
}: {
    length: number;
    value: string;
    onChange: (v: string) => void;
    disabled?: boolean;
    numeric?: boolean;
}) {
    const refs = Array.from({ length }, () => useRef<HTMLInputElement>(null));

    const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            if (!value[i] && i > 0) refs[i - 1].current?.focus();
            const next = value.split("");
            next[i] = "";
            onChange(next.join(""));
        }
    };

    const handleChange = (i: number, raw: string) => {
        const char = numeric ? raw.replace(/\D/g, "").slice(-1) : raw.slice(-1).toUpperCase();
        if (!char) return;
        const next = value.split("").concat(Array(length).fill("")).slice(0, length);
        next[i] = char;
        onChange(next.join(""));
        if (i < length - 1) refs[i + 1].current?.focus();
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").trim();
        const cleaned = numeric ? pasted.replace(/\D/g, "") : pasted.toUpperCase();
        const chars = cleaned.slice(0, length).split("");
        const next = [...chars, ...Array(length).fill("")].slice(0, length);
        onChange(next.join(""));
        const focusIdx = Math.min(chars.length, length - 1);
        refs[focusIdx].current?.focus();
    };

    return (
        <div className="flex gap-2 justify-center">
            {Array.from({ length }).map((_, i) => (
                <input
                    key={i}
                    ref={refs[i]}
                    type="text"
                    inputMode={numeric ? "numeric" : "text"}
                    maxLength={1}
                    value={value[i] ?? ""}
                    disabled={disabled}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKey(i, e)}
                    onPaste={handlePaste}
                    className="w-11 h-12 text-center text-[15px] font-bold border-2 rounded-lg outline-none transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                        borderColor: value[i] ? "#7C4A2D" : "#E8D5C4",
                        background: value[i] ? "#FDF6F0" : "#fff",
                        color: "#1A1A1A",
                        fontFamily: "'Outfit', sans-serif",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#7C4A2D")}
                    onBlur={(e) => (e.target.style.borderColor = value[i] ? "#7C4A2D" : "#E8D5C4")}
                />
            ))}
        </div>
    );
}

// ─── Types ───────────────────────────────────────────────────────────────────

type Step = "identifier" | "email-otp" | "totp";

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setAuthTokens } = useAuth();

    const [step, setStep] = useState<Step>("identifier");
    const [identifier, setIdentifier] = useState("");
    const [otp, setOtp] = useState("");
    const [totp, setTotp] = useState("");
    const [showTotp, setShowTotp] = useState(false);
    const [method, setMethod] = useState<"email" | "authenticator">("email");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const [success, setSuccess] = useState("");

    // Countdown timer for resend OTP
    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setInterval(() => setResendCooldown((s) => s - 1), 1000);
        return () => clearInterval(t);
    }, [resendCooldown]);

    // ── Step 1: Submit identifier ───────────────────────────────────────────

    const handleIdentifierSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!identifier.trim()) return;
        setError("");
        setLoading(true);
        try {
            const res = await api.loginInitiate(identifier.trim());
            if (res.requiresAuthenticator) {
                setMethod("authenticator");
                setStep("totp");
            } else {
                setMethod("email");
                setStep("email-otp");
                setResendCooldown(60);
            }
        } catch (err: any) {
            setError(err.message ?? "Could not find account. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // ── Step 2a: Verify email OTP ───────────────────────────────────────────

    const handleOTPVerify = async () => {
        if (otp.length < 6) return;
        setError("");
        setLoading(true);
        try {
            const res = await api.loginVerifyEmail(identifier.trim(), otp);
            setAuthTokens(res.token, res.refreshToken, res.user as any);
            setSuccess("Login successful! Redirecting…");
            setTimeout(() => {
                const next = searchParams.get("next") ?? "/dashboard";
                router.push(next);
            }, 800);
        } catch (err: any) {
            setError(err.message ?? "Invalid or expired OTP.");
            setOtp("");
        } finally {
            setLoading(false);
        }
    };

    // ── Step 2b: Verify TOTP ────────────────────────────────────────────────

    const handleTOTPVerify = async () => {
        if (totp.length < 6) return;
        setError("");
        setLoading(true);
        try {
            const res = await api.loginVerifyAuthenticator(identifier.trim(), totp);
            setAuthTokens(res.token, res.refreshToken, res.user as any);
            setSuccess("Login successful! Redirecting…");
            setTimeout(() => {
                const next = searchParams.get("next") ?? "/dashboard";
                router.push(next);
            }, 800);
        } catch (err: any) {
            setError(err.message ?? "Invalid authenticator code.");
            setTotp("");
        } finally {
            setLoading(false);
        }
    };

    // ── Resend OTP ──────────────────────────────────────────────────────────

    const handleResend = async () => {
        if (resendCooldown > 0) return;
        setError("");
        setLoading(true);
        try {
            await api.loginInitiate(identifier.trim());
            setOtp("");
            setResendCooldown(60);
            setSuccess("A new OTP has been sent to your email.");
            setTimeout(() => setSuccess(""), 3000);
        } catch (err: any) {
            setError(err.message ?? "Could not resend OTP.");
        } finally {
            setLoading(false);
        }
    };

    // ── Auto-verify when OTP/TOTP is complete ───────────────────────────────

    useEffect(() => {
        if (step === "email-otp" && otp.length === 6) handleOTPVerify();
    }, [otp]);

    useEffect(() => {
        if (step === "totp" && totp.length === 6) handleTOTPVerify();
    }, [totp]);

    // ─── UI ──────────────────────────────────────────────────────────────────

    return (
        <div className="flex w-full max-w-[900px] min-h-[540px] rounded-2xl overflow-hidden shadow-2xl mx-4">
            {/* Left Panel */}
            <div
                className="hidden md:flex flex-col justify-between w-[42%] p-10"
                style={{ background: "#0D0D0D" }}
            >
                <div>
                    <div className="font-display text-2xl font-bold text-white mb-1">QuizMaster</div>
                    <div className="text-[11px]" style={{ color: "#888" }}>Best Quiz Platform for PMP</div>
                </div>
                <div className="space-y-5">
                    {[
                        { icon: "🎯", title: "Targeted Practice", desc: "Topic-wise PMP quiz sets designed to close your weakest gaps." },
                        { icon: "📊", title: "Live Leaderboard", desc: "See how you rank globally and regionally against peers." },
                        { icon: "🔐", title: "Secure Login", desc: "Passwordless OTP and TOTP authenticator support." },
                    ].map((f) => (
                        <div key={f.title} className="flex gap-3">
                            <div
                                className="w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                                style={{ background: "rgba(124,74,45,0.25)" }}
                            >
                                {f.icon}
                            </div>
                            <div>
                                <p className="text-[13px] font-semibold text-white">{f.title}</p>
                                <p className="text-[11.5px] leading-snug" style={{ color: "#888" }}>{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="text-[11px]" style={{ color: "#555" }}>
                    © {new Date().getFullYear()} QuizMaster. All rights reserved.
                </p>
            </div>

            {/* Right Panel */}
            <div className="flex-1 bg-white flex flex-col justify-center px-10 py-12">

                {/* ── Step: Identifier ── */}
                {step === "identifier" && (
                    <form onSubmit={handleIdentifierSubmit} className="space-y-5">
                        <div>
                            <h2 className="font-display text-[22px] font-bold text-[#1A1A1A]">Welcome back</h2>
                            <p className="text-[13px] text-[#7A7A7A] mt-1">Sign in with your email or username</p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[13px]">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label className="text-[11.5px] font-medium text-[#7A7A7A] uppercase tracking-wide">
                                Email or Username
                            </label>
                            <input
                                type="text"
                                autoFocus
                                autoComplete="username"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 rounded-lg text-[14px] outline-none transition-all border font-sans"
                                style={{
                                    background: "#F7F4F0",
                                    borderColor: "#E8D5C4",
                                    color: "#1A1A1A",
                                }}
                                onFocus={(e) => (e.target.style.borderColor = "#7C4A2D")}
                                onBlur={(e) => (e.target.style.borderColor = "#E8D5C4")}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !identifier.trim()}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: "#7C4A2D" }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Continue <ArrowRight className="w-4 h-4" /></>}
                        </button>

                        <p className="text-center text-[13px] text-[#7A7A7A]">
                            Don&apos;t have an account?{" "}
                            <Link href="/register" className="font-semibold" style={{ color: "#7C4A2D" }}>
                                Create one
                            </Link>
                        </p>
                    </form>
                )}

                {/* ── Step: Email OTP ── */}
                {step === "email-otp" && (
                    <div className="space-y-6">
                        <div>
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                                style={{ background: "#FDF6F0" }}
                            >
                                <Mail className="w-6 h-6" style={{ color: "#7C4A2D" }} />
                            </div>
                            <h2 className="font-display text-[22px] font-bold text-[#1A1A1A]">Check your email</h2>
                            <p className="text-[13px] text-[#7A7A7A] mt-1">
                                We sent a 6-character OTP to{" "}
                                <span className="font-semibold text-[#1A1A1A]">{identifier}</span>
                            </p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[13px]">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-[13px]">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                {success}
                            </div>
                        )}

                        <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} numeric={false} />

                        <button
                            onClick={handleOTPVerify}
                            disabled={loading || otp.length < 6}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: "#7C4A2D" }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Verify OTP <ArrowRight className="w-4 h-4" /></>}
                        </button>

                        <div className="flex items-center justify-between text-[12.5px]">
                            <button
                                onClick={() => { setStep("identifier"); setOtp(""); setError(""); }}
                                className="text-[#7A7A7A] hover:text-[#1A1A1A] transition-colors"
                            >
                                ← Change identifier
                            </button>
                            <button
                                onClick={handleResend}
                                disabled={resendCooldown > 0 || loading}
                                className="flex items-center gap-1 font-medium transition-colors disabled:opacity-50"
                                style={{ color: "#7C4A2D" }}
                            >
                                <RefreshCw className="w-3 h-3" />
                                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step: TOTP ── */}
                {step === "totp" && (
                    <div className="space-y-6">
                        <div>
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                                style={{ background: "#FDF6F0" }}
                            >
                                <ShieldCheck className="w-6 h-6" style={{ color: "#7C4A2D" }} />
                            </div>
                            <h2 className="font-display text-[22px] font-bold text-[#1A1A1A]">Authenticator code</h2>
                            <p className="text-[13px] text-[#7A7A7A] mt-1">
                                Enter the 6-digit code from your authenticator app
                            </p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[13px]">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="relative">
                            <OTPInput
                                length={6}
                                value={totp}
                                onChange={setTotp}
                                disabled={loading}
                                numeric={true}
                            />
                        </div>

                        <button
                            onClick={handleTOTPVerify}
                            disabled={loading || totp.length < 6}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: "#7C4A2D" }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Verify Code <ArrowRight className="w-4 h-4" /></>}
                        </button>

                        <button
                            onClick={() => { setStep("identifier"); setTotp(""); setError(""); }}
                            className="w-full text-center text-[12.5px] text-[#7A7A7A] hover:text-[#1A1A1A] transition-colors"
                        >
                            ← Change identifier
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}