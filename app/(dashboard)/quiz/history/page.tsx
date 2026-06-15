'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { quizService } from '@/services/quiz.service';
import { leaderboardService } from '@/services/leaderboard.service';
import {
    FiBookOpen,
    FiCheckCircle,
    FiXCircle,
    FiTrendingUp,
    FiCalendar,
    FiEye,
    FiBarChart2,
    FiAward,
    FiClock,
    FiStar,
    FiChevronRight,
    FiPieChart
} from 'react-icons/fi';
import toast from 'react-hot-toast';

interface QuizHistory {
    quiz_code: string;
    type: string;
    status: string;
    result: string;
    percentage: number;
    achieved_marks: number;
    max_marks: number;
    started_at: string;
    completed_at?: string;
    total_questions?: number;
}

interface QuizStats {
    totalQuizzes: number;
    passedQuizzes: number;
    failedQuizzes: number;
    averagePercentage: number;
    bestPercentage: number;
    totalMarks: number;
    totalQuestions: number;
}

export default function QuizHistoryPage() {
    const router = useRouter();
    const [quizzes, setQuizzes] = useState<QuizHistory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState<QuizStats>({
        totalQuizzes: 0,
        passedQuizzes: 0,
        failedQuizzes: 0,
        averagePercentage: 0,
        bestPercentage: 0,
        totalMarks: 0,
        totalQuestions: 0,
    });

    useEffect(() => {
        fetchQuizHistory();
        fetchUserStats();
    }, []);

    const fetchQuizHistory = async () => {
        setIsLoading(true);
        try {
            const response = await quizService.getUserQuizHistory(50, 0);


            const completedQuizzes = response.quizzes?.filter(q => q.status === 'COMPLETED') || [];
            const passedQuizzes = completedQuizzes.filter(q => q.result === 'PASS');
            const failedQuizzes = completedQuizzes.filter(q => q.result === 'FAIL');
            const avgPercentage = completedQuizzes.length > 0
                ? completedQuizzes.reduce((sum, q) => sum + (q.percentage || 0), 0) / completedQuizzes.length
                : 0;
            const bestPercentage = completedQuizzes.length > 0
                ? Math.max(...completedQuizzes.map(q => q.percentage || 0))
                : 0;

            setStats({
                totalQuizzes: response.quizzes?.length || 0,
                passedQuizzes: passedQuizzes.length,
                failedQuizzes: failedQuizzes.length,
                averagePercentage: avgPercentage,
                bestPercentage: bestPercentage,
                totalMarks: completedQuizzes.reduce((sum, q) => sum + (q.achieved_marks || 0), 0),
                totalQuestions: completedQuizzes.reduce((sum, q) => sum + (q.total_questions || 0), 0),
            });
        } catch (error) {
            console.error('Fetch quiz history error:', error);
            toast.error('Failed to load quiz history');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUserStats = async () => {
        try {
            const response = await leaderboardService.getUserStats();
            if (response?.stats?.statistics) {
                const statsData = response.stats.statistics;
                setStats(prev => ({
                    ...prev,
                    totalQuizzes: statsData.totalQuizzesTaken || prev.totalQuizzes,
                    passedQuizzes: statsData.quizzesPassed || prev.passedQuizzes,
                    failedQuizzes: statsData.quizzesFailed || prev.failedQuizzes,
                    averagePercentage: statsData.averagePercentage || prev.averagePercentage,
                    bestPercentage: statsData.bestPercentage || prev.bestPercentage,
                    totalMarks: statsData.totalMarksObtained || prev.totalMarks,
                    totalQuestions: statsData.totalQuestionsAnswered || prev.totalQuestions,
                }));
            }
        } catch (error) {
            console.error('Fetch user stats error:', error);
        }
    };

    const getStatusColor = (status: string, result?: string) => {
        if (status === 'COMPLETED') {
            return result === 'PASS' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700';
        }
        if (status === 'IN_PROCESS') return 'bg-sky-50 text-sky-700';
        if (status === 'DISQUALIFIED') return 'bg-amber-50 text-amber-700';
        return 'bg-gray-50 text-gray-600';
    };

    const getStatusText = (status: string, result?: string) => {
        if (status === 'COMPLETED') return result === 'PASS' ? 'Passed' : 'Failed';
        if (status === 'IN_PROCESS') return 'In Progress';
        if (status === 'DISQUALIFIED') return 'Disqualified';
        return status;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const StatCard = ({ title, value, icon: Icon, trend, trendValue }: any) => (
        <div className="stat-card">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-stone-500 mb-1">{title}</p>
                    <p className="text-3xl font-serif text-stone-800">{value}</p>
                    {trend && (
                        <p className="text-xs text-stone-400 mt-2 flex items-center gap-1">
                            <FiTrendingUp className="w-3 h-3" />
                            {trendValue}
                        </p>
                    )}
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl">
                    <Icon className="w-5 h-5 text-amber-600" />
                </div>
            </div>
        </div>
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-stone-500">Loading your quiz history...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="bg-gradient-to-br from-amber-50 via-stone-50 to-white rounded-2xl p-8 border border-stone-100 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-amber-100 rounded-xl">
                        <FiBookOpen className="w-6 h-6 text-amber-700" />
                    </div>
                    <h1 className="text-3xl font-serif text-stone-800">My Quiz Journey</h1>
                </div>
                <p className="text-stone-500 ml-12">Track your progress, celebrate achievements, and keep growing</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                    title="Total Quizzes"
                    value={stats.totalQuizzes}
                    icon={FiBookOpen}
                    trend={stats.totalQuizzes > 0}
                    trendValue={`${stats.totalQuestions} questions answered`}
                />
                <StatCard
                    title="Passed"
                    value={stats.passedQuizzes}
                    icon={FiCheckCircle}
                    trend={stats.passedQuizzes > 0}
                    trendValue={`${stats.failedQuizzes} failed`}
                />
                <StatCard
                    title="Average Score"
                    value={`${stats.averagePercentage.toFixed(1)}%`}
                    icon={FiPieChart}
                    trend={stats.bestPercentage > 0}
                    trendValue={`Best: ${stats.bestPercentage.toFixed(1)}%`}
                />
                <StatCard
                    title="Total Marks"
                    value={`${stats.totalMarks}/${stats.totalQuestions}`}
                    icon={FiAward}
                    trend={stats.totalMarks > 0}
                    trendValue="Overall performance"
                />
            </div>

            {/* Quiz List */}
            <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm">
                <div className="px-6 py-5 border-b border-stone-100 bg-gradient-to-r from-stone-50 to-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-serif text-stone-800">All Quizzes</h2>
                            <p className="text-sm text-stone-500 mt-1">View and manage your quiz attempts</p>
                        </div>
                        <button
                            onClick={() => router.push('/quiz/new')}
                            className="btn-primary flex items-center gap-2 text-sm"
                        >
                            <FiBookOpen className="w-4 h-4" />
                            New Quiz
                        </button>
                    </div>
                </div>

                {quizzes.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-5">
                            <FiBookOpen className="w-10 h-10 text-stone-400" />
                        </div>
                        <h3 className="text-xl font-serif text-stone-800 mb-2">No quizzes yet</h3>
                        <p className="text-stone-500 mb-6">Start your first quiz to see your history</p>
                        <button
                            onClick={() => router.push('/quiz/new')}
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <FiBookOpen className="w-4 h-4" />
                            Start New Quiz
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-stone-100">
                        {quizzes.map((quiz) => (
                            <div key={quiz.quiz_code} className="p-6 hover:bg-stone-50/50 transition-all duration-200">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    {/* Quiz Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status, quiz.result)}`}>
                                                {getStatusText(quiz.status, quiz.result)}
                                            </span>
                                            <span className="text-xs text-stone-400 font-mono bg-stone-50 px-2 py-1 rounded-lg">
                                                {quiz.quiz_code}
                                            </span>
                                        </div>

                                        <h3 className="font-serif text-lg text-stone-800 mb-2">
                                            {quiz.type === 'PRACTICE' ? '📚 Practice Quiz' : '🎯 Mock Exam'}
                                        </h3>

                                        <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500">
                                            <div className="flex items-center gap-1.5">
                                                <FiCalendar className="w-3.5 h-3.5" />
                                                <span>{formatDate(quiz.started_at)}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <FiBarChart2 className="w-3.5 h-3.5" />
                                                <span>{quiz.total_questions || 0} Questions</span>
                                            </div>
                                            {quiz.completed_at && (
                                                <div className="flex items-center gap-1.5">
                                                    <FiClock className="w-3.5 h-3.5" />
                                                    <span>
                                                        {Math.floor((new Date(quiz.completed_at).getTime() - new Date(quiz.started_at).getTime()) / 60000)} min
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Score & Actions */}
                                    <div className="flex items-center gap-4">
                                        {quiz.percentage !== undefined && quiz.status === 'COMPLETED' && (
                                            <div className="text-right min-w-[100px]">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-2xl font-serif font-semibold text-stone-800">
                                                        {quiz.percentage.toFixed(0)}%
                                                    </span>
                                                    <span className="text-xs text-stone-400">score</span>
                                                </div>
                                                <div className="text-xs text-stone-400 mt-0.5">
                                                    {quiz.achieved_marks}/{quiz.max_marks} marks
                                                </div>
                                            </div>
                                        )}

                                        {quiz.status === 'COMPLETED' ? (
                                            <button
                                                onClick={() => router.push(`/quiz/${quiz.quiz_code}/result`)}
                                                className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 text-amber-700 rounded-xl hover:bg-amber-100 transition-all duration-200 font-medium"
                                            >
                                                <FiEye className="w-4 h-4" />
                                                View Results
                                                <FiChevronRight className="w-3 h-3" />
                                            </button>
                                        ) : quiz.status === 'IN_PROCESS' ? (
                                            <button
                                                onClick={() => router.push(`/quiz/${quiz.quiz_code}`)}
                                                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-all duration-200 font-medium"
                                            >
                                                <FiBookOpen className="w-4 h-4" />
                                                Continue
                                                <FiChevronRight className="w-3 h-3" />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => router.push('/quiz/new')}
                                                className="flex items-center gap-2 px-4 py-2.5 bg-stone-100 text-stone-600 rounded-xl hover:bg-stone-200 transition-all duration-200 font-medium"
                                            >
                                                <FiBookOpen className="w-4 h-4" />
                                                Try Again
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Performance Bar for Completed Quizzes */}
                                {quiz.status === 'COMPLETED' && quiz.percentage !== undefined && (
                                    <div className="mt-5">
                                        <div className="flex justify-between text-xs text-stone-500 mb-2">
                                            <span>Performance</span>
                                            <span className="font-medium">{quiz.percentage.toFixed(0)}%</span>
                                        </div>
                                        <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-700 ${quiz.percentage >= 60 ? 'bg-emerald-500' : 'bg-rose-500'
                                                    }`}
                                                style={{ width: `${quiz.percentage}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs text-stone-400 mt-2">
                                            <span>0%</span>
                                            <span className="text-amber-600">Passing (60%)</span>
                                            <span>100%</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Achievement Section */}
            {quizzes.length > 0 && (stats.passedQuizzes >= 3 || stats.bestPercentage >= 85) && (
                <div className="bg-gradient-to-br from-amber-50 to-stone-50 rounded-2xl p-6 border border-amber-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-amber-100 rounded-xl">
                            <FiStar className="w-5 h-5 text-amber-600" />
                        </div>
                        <h3 className="text-lg font-serif text-stone-800">Your Achievements</h3>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {stats.passedQuizzes >= 5 && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-amber-200 shadow-sm">
                                <FiStar className="w-4 h-4 text-amber-500" />
                                <span className="text-sm text-stone-700">5+ Quizzes Passed</span>
                            </div>
                        )}
                        {stats.bestPercentage >= 90 && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-emerald-200 shadow-sm">
                                <FiAward className="w-4 h-4 text-emerald-500" />
                                <span className="text-sm text-stone-700">90%+ Score Achieved</span>
                            </div>
                        )}
                        {stats.totalQuizzes >= 10 && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-sky-200 shadow-sm">
                                <FiBookOpen className="w-4 h-4 text-sky-500" />
                                <span className="text-sm text-stone-700">10+ Quizzes Completed</span>
                            </div>
                        )}
                        {stats.averagePercentage >= 75 && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-purple-200 shadow-sm">
                                <FiTrendingUp className="w-4 h-4 text-purple-500" />
                                <span className="text-sm text-stone-700">75%+ Average Score</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}