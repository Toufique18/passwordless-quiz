'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { quizService } from '@/services/quiz.service';
import { FiHelpCircle, FiCheck, FiAlertCircle, FiClock } from 'react-icons/fi';

interface Question {
    question_code: string;
    question: string;
    options: Array<{ label: string; option: string }>;
    max_time: number;
    question_number: number;
    total_questions: number;
    time_remaining: {
        quiz_remaining_seconds: number;
        question_remaining_seconds: number;
    };
}

export default function QuizPage() {
    const router = useRouter();
    const params = useParams();
    const quizCode = params.code as string;

    const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [hint, setHint] = useState('');
    const [timeLeft, setTimeLeft] = useState(0);
    const [quizCompleted, setQuizCompleted] = useState(false);

    const fetchCurrentQuestion = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await quizService.getCurrentQuestion(quizCode);
            setCurrentQuestion(response.question);
            setTimeLeft(response.question.time_remaining.question_remaining_seconds);
            setSelectedOption(null);
            setShowHint(false);
            setHint('');
        } catch (error: any) {
            console.error('Fetch question error:', error);

            if (error.response?.data?.message?.includes('completed')) {
                router.push(`/quiz/${quizCode}/result`);
            } else if (error.response?.data?.code === 'DISQUALIFIED') {
                toast.error('Quiz disqualified due to time limit');
                router.push('/dashboard');
            } else {
                toast.error(error.response?.data?.message || 'Failed to load question');
            }
        } finally {
            setIsLoading(false);
        }
    }, [quizCode, router]);

    useEffect(() => {
        if (quizCode) {
            fetchCurrentQuestion();
        }
    }, [quizCode, fetchCurrentQuestion]);

    // Timer effect
    useEffect(() => {
        if (!currentQuestion || isLoading || quizCompleted) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [currentQuestion, isLoading, quizCompleted]);

    const handleAutoSubmit = async () => {
        if (!selectedOption) {
            toast.error('Time\'s up! Please answer the question.');
            // Auto-select first option or submit without answer?
            // For now, we'll just show error
        }
    };

    const handleGetHint = async () => {
        if (showHint) return;

        setIsLoading(true);
        try {
            const response = await quizService.getHint(quizCode);
            setHint(response.hint.hint);
            setShowHint(true);
            toast.success('Hint revealed!');
        } catch (error) {
            console.error('Get hint error:', error);
            toast.error('Failed to get hint');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmitAnswer = async () => {
        if (!selectedOption) {
            toast.error('Please select an answer');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await quizService.markOption(quizCode, selectedOption);

            if (response.is_correct) {
                toast.success(`Correct! +${response.marks_obtained} mark`);
            } else {
                toast.error(`Wrong answer. ${response.correct_answer}`);
                // Show explanation for wrong answer
                if (response.explanation) {
                    setTimeout(() => {
                        toast(response.explanation, { duration: 5000 });
                    }, 1000);
                }
            }

            if (response.quiz_completed) {
                setQuizCompleted(true);
                toast.success('Quiz completed! Redirecting to results...');
                setTimeout(() => {
                    router.push(`/quiz/${quizCode}/result`);
                }, 2000);
            } else {
                // Fetch next question
                await fetchCurrentQuestion();
            }
        } catch (error: any) {
            console.error('Submit answer error:', error);

            if (error.response?.data?.code === 'TIME_EXCEEDED') {
                toast.error('Time exceeded for this question');
                router.push('/dashboard');
            } else {
                toast.error(error.response?.data?.message || 'Failed to submit answer');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-brown-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-primary-500">Loading question...</p>
                </div>
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <p className="text-primary-500">No questions available</p>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="mt-4 btn-primary"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (quizCompleted) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FiCheck className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-serif text-primary-800 mb-2">Quiz Completed!</h2>
                    <p className="text-primary-500">Redirecting to results...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="card">
                {/* Header */}
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-primary-100">
                    <div>
                        <p className="text-sm text-primary-500">
                            Question {currentQuestion.question_number} of {currentQuestion.total_questions}
                        </p>
                        <p className="text-xs text-primary-400 mt-1">Quiz Code: {quizCode}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-xs text-primary-500">Time Remaining</p>
                            <div className="flex items-center gap-1">
                                <FiClock className={`w-4 h-4 ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-brown-600'}`} />
                                <span className={`font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-primary-700'}`}>
                                    {formatTime(timeLeft)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Question */}
                <div className="mb-8">
                    <h2 className="text-xl font-serif text-primary-800 mb-6">
                        {currentQuestion.question}
                    </h2>

                    {/* Options */}
                    <div className="space-y-3">
                        {currentQuestion.options.map((opt) => (
                            <button
                                key={opt.label}
                                onClick={() => setSelectedOption(opt.label)}
                                className={`w-full text-left p-4 border rounded-lg transition-all ${selectedOption === opt.label
                                        ? 'border-brown-600 bg-brown-50 shadow-sm'
                                        : 'border-primary-200 hover:border-primary-300 hover:bg-primary-50'
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold ${selectedOption === opt.label
                                            ? 'bg-brown-600 text-white'
                                            : 'bg-primary-100 text-primary-600'
                                        }`}>
                                        {opt.label}
                                    </div>
                                    <span className="flex-1 text-primary-700">{opt.option}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Hint Section */}
                {showHint && (
                    <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-100 animate-fade-in">
                        <p className="text-sm font-medium text-primary-700 mb-1">💡 Hint:</p>
                        <p className="text-primary-600">{hint}</p>
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={handleGetHint}
                        disabled={isLoading || showHint}
                        className="flex items-center gap-2 px-4 py-2 border border-primary-300 rounded-lg text-primary-600 hover:bg-primary-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FiHelpCircle className="w-4 h-4" />
                        Get Hint
                    </button>

                    <button
                        onClick={handleSubmitAnswer}
                        disabled={isSubmitting || !selectedOption}
                        className="flex-1 btn-primary flex items-center justify-center gap-2 py-2"
                    >
                        {isSubmitting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Submitting...
                            </>
                        ) : (
                            <>
                                <FiCheck className="w-4 h-4" />
                                Submit Answer
                            </>
                        )}
                    </button>
                </div>

                {/* Warning for time */}
                {timeLeft < 30 && timeLeft > 0 && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                        <FiAlertCircle className="w-4 h-4 text-red-500" />
                        <p className="text-sm text-red-700">
                            {timeLeft < 10 ? 'Hurry up!' : 'Few seconds remaining!'} Submit your answer quickly.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}