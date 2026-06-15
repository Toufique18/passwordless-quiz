'use client';

import { useState } from 'react';
import { FiBell, FiSearch, FiMenu } from 'react-icons/fi';
import { useAuthStore } from '@/store/auth.store';

interface HeaderProps {
    onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <header className="bg-paper border-b border-primary-100 px-6 py-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden p-2 rounded-lg hover:bg-primary-50 transition-colors"
                    >
                        <FiMenu className="w-5 h-5 text-primary-600" />
                    </button>

                    {/* Search Bar */}
                    <div className="hidden md:flex items-center bg-primary-50 rounded-lg px-3 py-2 min-w-[300px]">
                        <FiSearch className="w-4 h-4 text-primary-400" />
                        <input
                            type="text"
                            placeholder="Search quizzes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent border-none outline-none ml-2 text-sm text-primary-700 placeholder-primary-400 flex-1"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Notifications */}
                    <button className="p-2 rounded-lg hover:bg-primary-50 transition-colors relative">
                        <FiBell className="w-5 h-5 text-primary-600" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-brown-500 rounded-full"></span>
                    </button>

                    {/* Date */}
                    <div className="hidden sm:block text-right">
                        <p className="text-xs text-primary-500">
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}