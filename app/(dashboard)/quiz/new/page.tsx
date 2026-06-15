'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { quizService } from '@/services/quiz.service';
import { FiTarget, FiClock, FiAward, FiZap } from 'react-icons/fi';

const QUIZ_CATEGORIES = [
    'Agile',
    'Benefits Realization',
    'Change Management',
    'Communications Management',
    'Cost Management',
    'Earned Value Management',
    'Governance',
    'Hybrid',
    'Integrated Change Control',
    'Performance Measurement',
    'Predictive',
    'Procurement Management',
    'Risk Management',
    'Schedule Management',
    'Scrum',
    'Servant Leadership',
    'Stakeholder Engagement',
    'Stakeholder Management',
    'Team Management',
];

export default function NewQuizPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [quizConfig, setQuizConfig] = useState({
        type: 'PRACTICE',
        totalQuestions: 10,
        passingPercentage: 60,
        categories: [] as string[],
    });

    const handleStartQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await quizService.startQuiz(
                quizConfig.type,
                quizConfig.totalQuestions,
                quizConfig.categories
            );

            if (response.quiz && response.quiz.quiz_code) {
                toast.success('Quiz started! Good luck!');
                // Redirect to the quiz page immediately
                router.push(`/quiz/${response.quiz.quiz_code}`);
            } else {
                toast.error('Failed to start quiz. Please try again.');
            }
        } catch (error: any) {
            console.error('Start quiz error:', error);
            toast.error(error.response?.data?.message || 'Failed to start quiz');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="card">
                <h1 className="text-2xl font-serif text-primary-800 mb-2">Start New Quiz</h1>
                <p className="text-primary-500 mb-6">Configure your quiz preferences below</p>

                <form onSubmit={handleStartQuiz} className="space-y-6">
                    {/* Quiz Type */}
                    <div>
                        <label className="block text-sm font-medium text-primary-700 mb-3">
                            Quiz Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setQuizConfig({ ...quizConfig, type: 'PRACTICE' })}
                                className={`p-4 border rounded-lg text-center transition-all ${quizConfig.type === 'PRACTICE'
                                        ? 'border-brown-600 bg-brown-50'
                                        : 'border-primary-200 hover:border-primary-300'
                                    }`}
                            >
                                <FiTarget className="w-6 h-6 mx-auto mb-2 text-brown-600" />
                                <p className="font-medium text-primary-800">Practice Mode</p>
                                <p className="text-xs text-primary-500 mt-1">Learn at your own pace</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setQuizConfig({ ...quizConfig, type: 'MOCK_EXAM' })}
                                className={`p-4 border rounded-lg text-center transition-all ${quizConfig.type === 'MOCK_EXAM'
                                        ? 'border-brown-600 bg-brown-50'
                                        : 'border-primary-200 hover:border-primary-300'
                                    }`}
                            >
                                <FiAward className="w-6 h-6 mx-auto mb-2 text-brown-600" />
                                <p className="font-medium text-primary-800">Mock Exam</p>
                                <p className="text-xs text-primary-500 mt-1">Test your knowledge</p>
                            </button>
                        </div>
                    </div>

                    {/* Number of Questions */}
                    <div>
                        <label className="block text-sm font-medium text-primary-700 mb-2">
                            Number of Questions: {quizConfig.totalQuestions}
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="5"
                                max="50"
                                step="5"
                                value={quizConfig.totalQuestions}
                                onChange={(e) => setQuizConfig({ ...quizConfig, totalQuestions: parseInt(e.target.value) })}
                                className="flex-1 h-2 bg-primary-200 rounded-lg appearance-none cursor-pointer accent-brown-600"
                            />
                            <span className="text-lg font-serif text-brown-600 min-w-[60px] text-center">
                                {quizConfig.totalQuestions}
                            </span>
                        </div>
                        <p className="text-xs text-primary-500 mt-2">Choose between 5 and 50 questions</p>
                    </div>

                    {/* Passing Percentage */}
                    <div>
                        <label className="block text-sm font-medium text-primary-700 mb-2">
                            Passing Percentage: {quizConfig.passingPercentage}%
                        </label>
                        <input
                            type="range"
                            min="40"
                            max="80"
                            step="5"
                            value={quizConfig.passingPercentage}
                            onChange={(e) => setQuizConfig({ ...quizConfig, passingPercentage: parseInt(e.target.value) })}
                            className="w-full h-2 bg-primary-200 rounded-lg appearance-none cursor-pointer accent-brown-600"
                        />
                        <div className="flex justify-between text-xs text-primary-500 mt-1">
                            <span>40%</span>
                            <span>50%</span>
                            <span>60%</span>
                            <span>70%</span>
                            <span>80%</span>
                        </div>
                    </div>

                    {/* Category Selector */}
                    <div>
                        <label className="block text-sm font-medium text-primary-700 mb-3">
                            Select Categories
                        </label>
                        <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto rounded-lg border border-primary-200 p-3 bg-white">
                            {QUIZ_CATEGORIES.map((category) => {
                                const selected = quizConfig.categories.includes(category);
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => {
                                            const nextCategories = selected
                                                ? quizConfig.categories.filter((c) => c !== category)
                                                : [...quizConfig.categories, category];
                                            setQuizConfig({ ...quizConfig, categories: nextCategories });
                                        }}
                                        className={`rounded-lg px-3 py-2 text-left text-sm transition-all ${selected
                                            ? 'bg-brown-600 text-white border border-brown-700'
                                            : 'bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100'
                                        }`}
                                    >
                                        {category}
                                    </button>
                                );
                            })}
                        </div>
                        <p className="text-xs text-primary-500 mt-2">
                            Choose one or more categories, or leave blank to use all questions.
                        </p>
                    </div>

                    {/* Quiz Info */}
                    <div className="bg-primary-50 rounded-lg p-4">
                        <h3 className="font-medium text-primary-800 mb-3">Quiz Information</h3>
                        <div className="space-y-2 text-sm text-primary-600">
                            <div className="flex items-center gap-2">
                                <FiZap className="w-4 h-4 text-brown-600" />
                                <span>Each question carries 1 mark</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FiZap className="w-4 h-4 text-brown-600" />
                                <span>No negative marking</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FiClock className="w-4 h-4 text-brown-600" />
                                <span>Maximum {quizConfig.totalQuestions * 60} seconds total time</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FiAward className="w-4 h-4 text-brown-600" />
                                <span>{quizConfig.passingPercentage}% marks required to pass</span>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-lg"
                    >
                        {isLoading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Starting Quiz...
                            </>
                        ) : (
                            <>
                                <FiZap className="w-5 h-5" />
                                Start Quiz Now
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}