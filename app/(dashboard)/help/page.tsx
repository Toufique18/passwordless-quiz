'use client';

import { useState } from 'react';
import { FiHelpCircle, FiMail, FiBook, FiVideo, FiMessageCircle, FiChevronRight } from 'react-icons/fi';

export default function HelpCenterPage() {
    const [searchQuery, setSearchQuery] = useState('');

    const faqs = [
        {
            question: "How do I start a quiz?",
            answer: "Click on 'Start Quiz' in the sidebar, select your preferences (quiz type, number of questions, passing percentage), and click 'Start Quiz Now' to begin."
        },
        {
            question: "How does passwordless authentication work?",
            answer: "You receive a 6-digit OTP on your registered email. Enter this OTP to login without needing a password."
        },
        {
            question: "What happens if I exceed the time limit?",
            answer: "If you exceed the time limit for any question or the total quiz duration, you will be automatically disqualified from the quiz."
        },
        {
            question: "How is the leaderboard calculated?",
            answer: "The leaderboard is based on average percentage score across all quizzes, with higher scores ranking better."
        },
        {
            question: "Can I enable two-factor authentication?",
            answer: "Yes, go to your Profile page and click on 'Enable 2FA' to set up Microsoft or Google Authenticator."
        },
        {
            question: "What happens if I lose my authenticator app?",
            answer: "You can use backup codes provided during 2FA setup. If you lose both, contact support for account recovery."
        }
    ];

    const categories = [
        { icon: FiBook, title: "Getting Started", color: "bg-blue-500", count: 5 },
        { icon: FiVideo, title: "Video Tutorials", color: "bg-green-500", count: 8 },
        { icon: FiMessageCircle, title: "Community", color: "bg-purple-500", count: 12 },
        { icon: FiMail, title: "Contact Support", color: "bg-amber-500", count: 24 },
    ];

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-50 to-gray-50 rounded-lg p-8 border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                    <FiHelpCircle className="w-8 h-8 text-amber-600" />
                    <h1 className="text-2xl font-serif text-gray-800">Help Center</h1>
                </div>
                <p className="text-gray-600">
                    Find answers to common questions and get support for QuizMaster
                </p>
            </div>

            {/* Search Bar */}
            <div className="card">
                <input
                    type="text"
                    placeholder="Search for help topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
            </div>

            {/* Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map((category, index) => {
                    const Icon = category.icon;
                    return (
                        <div key={index} className="card hover:shadow-md transition-all cursor-pointer group">
                            <div className={`w-12 h-12 ${category.color} rounded-lg flex items-center justify-center mb-3`}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="font-semibold text-gray-800 mb-1">{category.title}</h3>
                            <p className="text-sm text-gray-500">{category.count} articles</p>
                        </div>
                    );
                })}
            </div>

            {/* FAQs */}
            <div className="card">
                <h2 className="text-xl font-serif text-gray-800 mb-4">Frequently Asked Questions</h2>
                <div className="space-y-4">
                    {filteredFaqs.map((faq, index) => (
                        <details key={index} className="group">
                            <summary className="flex items-center justify-between cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                <span className="font-medium text-gray-800">{faq.question}</span>
                                <FiChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                            </summary>
                            <div className="p-4 text-gray-600 border-l-2 border-amber-500 bg-white rounded-lg mt-2">
                                {faq.answer}
                            </div>
                        </details>
                    ))}
                </div>
            </div>

            {/* Contact Support */}
            <div className="card text-center bg-gradient-to-r from-amber-50 to-gray-50">
                <FiMail className="w-12 h-12 text-amber-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Still need help?</h3>
                <p className="text-gray-600 mb-4">Our support team is ready to assist you</p>
                <button className="btn-primary inline-flex items-center gap-2">
                    <FiMail className="w-4 h-4" />
                    Contact Support
                </button>
            </div>
        </div>
    );
}