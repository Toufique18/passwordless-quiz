"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowRight,
    Loader2,
    AlertCircle,
    Mail,
    RefreshCw,
    CheckCircle2,
    User,
    AtSign,
    Phone,
} from "lucide-react";
import * as api from "@/lib/api";

// ─── OTP Input ────────────────────────────────────────────────────────────────

function OTPInput({
    length = 6,
    value,
    onChange,
    disabled,
}: {
    length?: number;
    value: string;
    onChange: (v: string) => void;
    disabled?: boolean;
}) {
    const refs = Array.from({ length }, () => useRef<HTMLInputElement>(null));

    const handleChange = (i: number, raw: string) => {
        const char = raw.slice(-1).toUpperCase();
        if (!char) return;
        const arr = value.split("").concat(Array(length).fill("")).slice(0, length);
        arr[i] = char;
        onChange(arr.join(""));
        if (i < length - 1) refs[i + 1].current?.focus();
    };

    const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            const arr = value.split("").concat(Array(length).fill("")).slice(0, length);
            arr[i] = "";
            onChange(arr.join(""));
            if (!value[i] && i > 0) refs[i - 1].current?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const chars = e.clipboardData.getData("text").trim().toUpperCase().slice(0, length);
        const arr = [...chars.split(""), ...Array(length).fill("")].slice(0, length);
        onChange(arr.join(""));
        refs[Math.min(chars.length, length - 1)].current?.focus();
    };

    return (
        <div className="flex gap-2 justify-center">
            {Array.from({ length }).map((_, i) => (
                <input
                    key={i}
                    ref={refs[i]}
                    type="text"
                    maxLength={1}
                    value={value[i] ?? ""}
                    disabled={disabled}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKey(i, e)}
                    onPaste={handlePaste}
                    className="w-11 h-12 text-center text-[15px] font-bold border-2 rounded-lg outline-none transition-all duration-150 disabled:opacity-50"
                    style={{
                        borderColor: value[i] ? "#7C4A2D" : "#E8D5C4",
                        background: value[i] ? "#FDF6F0" : "#fff",
                        fontFamily: "'Outfit', sans-serif",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#7C4A2D")}
                    onBlur={(e) => (e.target.style.borderColor = value[i] ? "#7C4A2D" : "#E8D5C4")}
                />
            ))}
        </div>
    );
}

// ─── Field ────────────────────────────────────────────────────────────────────

function Field({
    label,
    icon: Icon,
    error,
    ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    icon: React.ElementType;
    error?: string;
}) {
    return (
        <div className="space-y-1.5">
            <label className="text-[11.5px] font-medium uppercase tracking-wide" style={{ color: "#7A7A7A" }}>
                {label}
            </label>
            <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Icon className="w-4 h-4" style={{ color: "#A0A0A0" }} />
                </div>
                <input
                    {...props}
                    className="w-full pl-10 pr-4 py-3 rounded-lg text-[14px] outline-none transition-all border font-sans"
                    style={{
                        background: "#F7F4F0",
                        borderColor: error ? "#C23B3B" : "#E8D5C4",
                        color: "#1A1A1A",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#7C4A2D")}
                    onBlur={(e) => (e.target.style.borderColor = error ? "#C23B3B" : "#E8D5C4")}
                />
            </div>
            {error && <p className="text-[11.5px] text-red-600">{error}</p>}
        </div>
    );
}

// ─── Page ────────────────────────────────────────────────────────────────────

type Step = "details" | "verify";

interface FormData {
    name: string;
    email: string;
    username: string;
    phoneNumber: string;
}

interface FormErrors {
    name?: string;
    email?: string;
    username?: string;
}

export default function RegisterPage() {
    const router = useRouter();

    const [step, setStep] = useState<Step>("details");
    const [form, setForm] = useState<FormData>({ name: "", email: "", username: "", phoneNumber: "" });
    const [errors, setErrors] = useState<FormErrors>({});
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [globalError, setGlobalError] = useState("");
    const [success, setSuccess] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const [expiryMinutes, setExpiryMinutes] = useState(10);

    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setInterval(() => setResendCooldown((s) => s - 1), 1000);
        return () => clearInterval(t);
    }, [resendCooldown]);

    // ── Validate ─────────────────────────────────────────────────────────────

    const validate = (): boolean => {
        const e: FormErrors = {};
        if (!form.name.trim()) e.name = "Full name is required";
        if (!form.email.trim()) e.email = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
        if (!form.username.trim()) e.username = "Username is required";
        else if (form.username.length < 3) e.username = "Username must be at least 3 characters";
        else if (!/^[a-zA-Z0-9_.]+$/.test(form.username)) e.username = "Only letters, numbers, _ and . allowed";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    // ── Step 1: Initiate registration ────────────────────────────────────────

    const handleDetailsSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setGlobalError("");
        setLoading(true);
        try {
            const res = await api.registerInitiate({
                email: form.email.trim(),
                username: form.username.trim(),
                name: form.name.trim(),
                phoneNumber: form.phoneNumber.trim() || undefined,
            });
            setExpiryMinutes(res.expiryMinutes ?? 10);
            setStep("verify");
            setResendCooldown(60);
        } catch (err: any) {
            if (err.field === "email") setErrors((p) => ({ ...p, email: err.message }));
            else if (err.field === "username") setErrors((p) => ({ ...p, username: err.message }));
            else setGlobalError(err.message ?? "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // ── Step 2: Verify OTP ───────────────────────────────────────────────────

    const handleVerify = async () => {
        if (otp.length < 6) return;
        setGlobalError("");
        setLoading(true);
        try {
            await api.registerVerify(form.email.trim(), otp);
            setSuccess("Account created! Redirecting to login…");
            setTimeout(() => router.push("/login?registered=1"), 1200);
        } catch (err: any) {
            setGlobalError(err.message ?? "Invalid or expired OTP.");
            setOtp("");
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (resendCooldown > 0) return;
        setGlobalError("");
        setLoading(true);
        try {
            await api.registerResendOTP(form.email.trim());
            setOtp("");
            setResendCooldown(60);
            setSuccess("New OTP sent to your email.");
            setTimeout(() => setSuccess(""), 3000);
        } catch (err: any) {
            setGlobalError(err.message ?? "Could not resend OTP.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (step === "verify" && otp.length === 6) handleVerify();
    }, [otp]);

    const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((p) => ({ ...p, [k]: e.target.value }));
        setErrors((p) => ({ ...p, [k]: undefined }));
    };

    // ─── UI ──────────────────────────────────────────────────────────────────

    return (
        <div className="flex w-full max-w-[900px] min-h-[560px] rounded-2xl overflow-hidden shadow-2xl mx-4">
            {/* Left Panel */}
            <div
                className="hidden md:flex flex-col justify-between w-[42%] p-10"
                style={{ background: "#0D0D0D" }}
            >
                <div>
                    <div className="font-display text-2xl font-bold text-white mb-1">QuizMaster</div>
                    <div className="text-[11px]" style={{ color: "#888" }}>Best Quiz Platform for PMP</div>
                </div>
                <div className="space-y-4">
                    <div
                        className="rounded-xl p-5"
                        style={{ background: "rgba(124,74,45,0.15)", border: "1px solid rgba(124,74,45,0.3)" }}
                    >
                        <p className="text-[13px] font-semibold text-white mb-1">Start your PMP journey today</p>
                        <p className="text-[12px] leading-relaxed" style={{ color: "#888" }}>
                            Join thousands of PMP candidates who use QuizMaster to practice, track progress, and pass their exam with confidence.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: "Questions", value: "2,400+" },
                            { label: "Candidates", value: "12K+" },
                            { label: "Pass Rate", value: "89%" },
                            { label: "Categories", value: "15+" },
                        ].map((s) => (
                            <div key={s.label} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.05)" }}>
                                <p className="font-display text-[18px] font-bold" style={{ color: "#A0632A" }}>{s.value}</p>
                                <p className="text-[11px]" style={{ color: "#666" }}>{s.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-[11px]" style={{ color: "#555" }}>
                    © {new Date().getFullYear()} QuizMaster. All rights reserved.
                </p>
            </div>

            {/* Right Panel */}
            <div className="flex-1 bg-white flex flex-col justify-center px-10 py-10">

                {/* ── Step: Details ── */}
                {step === "details" && (
                    <form onSubmit={handleDetailsSubmit} className="space-y-4">
                        <div>
                            <h2 className="font-display text-[22px] font-bold text-[#1A1A1A]">Create account</h2>
                            <p className="text-[13px] mt-1" style={{ color: "#7A7A7A" }}>
                                Fill in your details to get started
                            </p>
                        </div>

                        {globalError && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[13px]">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {globalError}
                            </div>
                        )}

                        <Field
                            label="Full Name"
                            icon={User}
                            type="text"
                            placeholder="Ahmad Hassan"
                            value={form.name}
                            onChange={set("name")}
                            error={errors.name}
                            autoFocus
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <Field
                                label="Email"
                                icon={Mail}
                                type="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={set("email")}
                                error={errors.email}
                            />
                            <Field
                                label="Username"
                                icon={AtSign}
                                type="text"
                                placeholder="ahmad.hassan"
                                value={form.username}
                                onChange={set("username")}
                                error={errors.username}
                            />
                        </div>
                        <Field
                            label="Phone (optional)"
                            icon={Phone}
                            type="tel"
                            placeholder="+92 300 1234567"
                            value={form.phoneNumber}
                            onChange={set("phoneNumber")}
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-semibold text-white transition-all disabled:opacity-50"
                            style={{ background: "#7C4A2D" }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create account <ArrowRight className="w-4 h-4" /></>}
                        </button>

                        <p className="text-center text-[13px]" style={{ color: "#7A7A7A" }}>
                            Already have an account?{" "}
                            <Link href="/login" className="font-semibold" style={{ color: "#7C4A2D" }}>Sign in</Link>
                        </p>
                    </form>
                )}

                {/* ── Step: Verify OTP ── */}
                {step === "verify" && (
                    <div className="space-y-6">
                        <div>
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                                style={{ background: "#FDF6F0" }}
                            >
                                <Mail className="w-6 h-6" style={{ color: "#7C4A2D" }} />
                            </div>
                            <h2 className="font-display text-[22px] font-bold text-[#1A1A1A]">Verify your email</h2>
                            <p className="text-[13px] mt-1" style={{ color: "#7A7A7A" }}>
                                We sent a 6-character OTP to{" "}
                                <span className="font-semibold text-[#1A1A1A]">{form.email}</span>.{" "}
                                It expires in {expiryMinutes} minutes.
                            </p>
                        </div>

                        {globalError && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[13px]">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {globalError}
                            </div>
                        )}
                        {success && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-[13px]">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                {success}
                            </div>
                        )}

                        <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />

                        <button
                            onClick={handleVerify}
                            disabled={loading || otp.length < 6}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-semibold text-white transition-all disabled:opacity-50"
                            style={{ background: "#7C4A2D" }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Verify & Create Account <ArrowRight className="w-4 h-4" /></>}
                        </button>

                        <div className="flex items-center justify-between text-[12.5px]">
                            <button
                                onClick={() => { setStep("details"); setOtp(""); setGlobalError(""); }}
                                style={{ color: "#7A7A7A" }}
                                className="hover:text-[#1A1A1A] transition-colors"
                            >
                                ← Edit details
                            </button>
                            <button
                                onClick={handleResend}
                                disabled={resendCooldown > 0 || loading}
                                className="flex items-center gap-1 font-medium disabled:opacity-50 transition-colors"
                                style={{ color: "#7C4A2D" }}
                            >
                                <RefreshCw className="w-3 h-3" />
                                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}