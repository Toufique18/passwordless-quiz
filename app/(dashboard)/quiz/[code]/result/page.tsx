'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { quizService } from '@/services/quiz.service';
import { FiCheckCircle, FiXCircle, FiClock, FiAward, FiTrendingUp, FiHome } from 'react-icons/fi';

export default function QuizResultPage() {
    const router = useRouter();
    const params = useParams();
    const quizCode = params.code as string;

    const [result, setResult] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchResult();
    }, []);

    const fetchResult = async () => {
        try {
            const response = await quizService.getQuizResult(quizCode);
            setResult(response.result);
        } catch (error) {
            console.error('Fetch result error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-brown-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-primary-500">Loading results...</p>
                </div>
            </div>
        );
    }

    if (!result) return null;

    const isPassed = result.result === 'PASS';
    const percentageColor = isPassed ? 'text-green-600' : 'text-red-600';

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Result Header */}
            <div className="card text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isPassed ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                    {isPassed ? (
                        <FiCheckCircle className="w-10 h-10 text-green-600" />
                    ) : (
                        <FiXCircle className="w-10 h-10 text-red-600" />
                    )}
                </div>

                <h1 className="text-2xl font-serif text-primary-800 mb-2">
                    Quiz {isPassed ? 'Passed!' : 'Failed'}
                </h1>
                <p className="text-primary-500 mb-4">Quiz Code: {result.quiz_code}</p>

                <div className="inline-flex items-baseline gap-2 px-6 py-3 bg-primary-50 rounded-lg">
                    <span className="text-3xl font-serif font-bold text-primary-800">
                        {result.percentage.toFixed(1)}%
                    </span>
                    <span className="text-primary-500">Score</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="card text-center">
                    <FiAward className="w-6 h-6 text-brown-600 mx-auto mb-2" />
                    <p className="text-2xl font-serif text-primary-800">{result.achieved_marks}</p>
                    <p className="text-xs text-primary-500">Marks Obtained</p>
                </div>

                <div className="card text-center">
                    <FiTrendingUp className="w-6 h-6 text-brown-600 mx-auto mb-2" />
                    <p className="text-2xl font-serif text-primary-800">{result.max_marks}</p>
                    <p className="text-xs text-primary-500">Total Marks</p>
                </div>

                <div className="card text-center">
                    <FiCheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-serif text-primary-800">{result.correct_answers}</p>
                    <p className="text-xs text-primary-500">Correct</p>
                </div>

                <div className="card text-center">
                    <FiXCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
                    <p className="text-2xl font-serif text-primary-800">{result.wrong_answers}</p>
                    <p className="text-xs text-primary-500">Wrong</p>
                </div>
            </div>

            {/* Time Info */}
            <div className="card">
                <h3 className="font-serif text-lg text-primary-800 mb-3">Time Information</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-primary-500">Started At</p>
                        <p className="font-medium text-primary-700">
                            {new Date(result.started_at).toLocaleString()}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-primary-500">Completed At</p>
                        <p className="font-medium text-primary-700">
                            {new Date(result.completed_at).toLocaleString()}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-primary-500">Total Time Taken</p>
                        <p className="font-medium text-primary-700">
                            {Math.floor(result.total_time_taken / 60)}m {result.total_time_taken % 60}s
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-primary-500">Avg. Time Per Question</p>
                        <p className="font-medium text-primary-700">{result.average_time_per_question}s</p>
                    </div>
                </div>
            </div>

            {/* Question Breakdown */}
            <div className="card">
                <h3 className="font-serif text-lg text-primary-800 mb-4">Question Breakdown</h3>
                <div className="space-y-4">
                    {result.question_breakdown.map((q: any) => (
                        <div key={q.question_number} className="border-b border-primary-100 pb-4 last:border-0">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <p className="font-medium text-primary-800">
                                        Q{q.question_number}. {q.question_text}
                                    </p>
                                    <p className="text-sm text-primary-500 mt-1">
                                        Your answer: <span className="font-medium">{q.user_answer || 'Not answered'}</span>
                                    </p>
                                    {!q.is_correct && (
                                        <p className="text-sm text-green-600 mt-1">
                                            Correct answer: {q.correct_answer}
                                        </p>
                                    )}
                                </div>
                                <div className="text-right">
                                    {q.is_correct ? (
                                        <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                                            <FiCheckCircle className="w-4 h-4" /> +1
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-red-600 text-sm">
                                            <FiXCircle className="w-4 h-4" /> 0
                                        </span>
                                    )}
                                    <p className="text-xs text-primary-400 mt-1">
                                        <FiClock className="w-3 h-3 inline mr-1" />
                                        {q.time_taken}s
                                    </p>
                                </div>
                            </div>
                            {q.explanation && (
                                <p className="text-sm text-primary-600 mt-2 p-2 bg-primary-50 rounded">
                                    {q.explanation}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
                <Link href="/dashboard" className="flex-1 btn-secondary flex items-center justify-center gap-2">
                    <FiHome className="w-4 h-4" />
                    Dashboard
                </Link>
                <Link href="/quiz/new" className="flex-1 btn-primary flex items-center justify-center gap-2">
                    <FiAward className="w-4 h-4" />
                    Take New Quiz
                </Link>
            </div>
        </div>
    );
}