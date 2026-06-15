'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import Header from './Header';
import { useAuthStore } from '@/store/auth.store';

const publicPaths = ['/login', '/register', '/verify'];

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

    useEffect(() => {
        const verifyAuth = async () => {
            const token = localStorage.getItem('auth_token');
            if (token && !isAuthenticated) {
                await checkAuth();
            }
        };

        verifyAuth();
    }, [pathname, checkAuth, isAuthenticated]);

    useEffect(() => {
        const isPublicPath = publicPaths.includes(pathname);

        if (!isLoading) {
            if (!isAuthenticated && !isPublicPath) {
                router.push('/login');
            } else if (isAuthenticated && isPublicPath) {
                router.push('/dashboard');
            }
        }
    }, [isAuthenticated, isLoading, pathname, router]);

    const isPublicPath = publicPaths.includes(pathname);

    if (isPublicPath) {
        return <>{children}</>;
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <Sidebar />
            </div>

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <>
                    <div
                        className="fixed inset-0 bg-black/70 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="fixed left-0 top-0 h-full z-50 lg:hidden w-72">
                        <Sidebar />
                    </div>
                </>
            )}

            {/* Main Content */}
            <div className="lg:pl-72">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="p-6 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}