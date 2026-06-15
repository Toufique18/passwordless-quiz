'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { authService } from '@/services/auth.service';
import { FiCheckCircle, FiRefreshCw } from 'react-icons/fi';

export default function VerificationPage({ params }: { params: { type: string } }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
    const email = searchParams.get('email') || sessionStorage.getItem('registrationEmail') || '';

    useEffect(() => {
        if (timeLeft > 0 && !isLoading) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft, isLoading]);

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) return;
        const newOtp = [...otp];
        newOtp[index] = value.toUpperCase();
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpCode = otp.join('');

        if (otpCode.length !== 6) {
            toast.error('Please enter complete 6-digit OTP');
            return;
        }

        setIsLoading(true);
        try {
            if (params.type === 'registration') {
                const response = await authService.verifyRegistration(email, otpCode);
                if (response.success) {
                    toast.success('Registration completed successfully!');
                    router.push('/login');
                }
            }
        } catch (error) {
            console.error('Verification error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (timeLeft > 0) {
            toast.error(`Please wait ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`);
            return;
        }

        setIsLoading(true);
        try {
            await authService.resendRegistrationOTP(email);
            toast.success('New OTP sent to your email');
            setTimeLeft(600);
            setOtp(['', '', '', '', '', '']);
        } catch (error) {
            console.error('Resend error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-serif text-brown-700">Verify Your Email</h1>
                    <p className="text-primary-500 mt-2">Enter the 6-digit code sent to your email</p>
                </div>

                <div className="bg-paper rounded-lg shadow-sm border border-primary-100 p-8">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-brown-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FiCheckCircle className="w-8 h-8 text-brown-600" />
                        </div>
                        <p className="text-sm text-primary-600">
                            We've sent a verification code to<br />
                            <span className="font-medium text-primary-800">{email}</span>
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="flex justify-center gap-2 mb-6">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    className="w-12 h-12 text-center text-2xl font-semibold border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brown-400 focus:border-transparent"
                                    maxLength={1}
                                    disabled={isLoading}
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                'Verify Email'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={handleResend}
                            disabled={isLoading || timeLeft > 0}
                            className="text-sm text-brown-600 hover:text-brown-700 flex items-center justify-center gap-1 mx-auto"
                        >
                            <FiRefreshCw className="w-3 h-3" />
                            {timeLeft > 0 ? (
                                `Resend code in ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`
                            ) : (
                                'Resend code'
                            )}
                        </button>
                    </div>

                    <div className="mt-6 pt-6 border-t border-primary-100 text-center">
                        <Link href="/login" className="text-sm text-primary-500 hover:text-primary-700">
                            ← Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}