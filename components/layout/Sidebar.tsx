"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, ClipboardList, Trophy, User,
    HelpCircle, LogOut, MapPin, Hash,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, iconBg: "bg-white/10", iconColor: "text-white" },
    { href: "/quizzes", label: "My Quizzes", icon: ClipboardList, iconBg: "bg-blue-500/15", iconColor: "text-blue-400" },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy, iconBg: "bg-amber-400/15", iconColor: "text-amber-400" },
    { href: "/profile", label: "Profile", icon: User, iconBg: "bg-emerald-400/15", iconColor: "text-emerald-400" },
];

function initials(name?: string | null) {
    if (!name) return "?";
    return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <aside className="w-[260px] min-w-[260px] flex flex-col overflow-y-auto" style={{ background: "#0D0D0D" }}>
            {/* Brand */}
            <div className="px-5 py-6 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <h1 className="font-display text-xl font-bold text-white tracking-tight">QuizMaster</h1>
                <p className="text-[11px] mt-0.5" style={{ color: "#888" }}>Best Quiz Platform for PMP</p>
            </div>

            {/* User */}
            <div className="px-5 py-5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                {user ? (
                    <>
                        <div className="flex items-center gap-3">
                            <div className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-white font-semibold text-base flex-shrink-0"
                                style={{ background: "linear-gradient(135deg,#A0632A,#7C4A2D)" }}>
                                {initials(user.name)}
                            </div>
                            <div className="min-w-0">
                                <p className="text-[14px] font-semibold text-white truncate">{user.name}</p>
                                <p className="text-[11.5px] truncate" style={{ color: "#888" }}>{user.email}</p>
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap mt-3">
                            {user.country && (
                                <span className="flex items-center gap-1 text-[10.5px] rounded px-2 py-1"
                                    style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.6)" }}>
                                    <MapPin className="w-2.5 h-2.5 opacity-60" />{user.country}
                                </span>
                            )}
                            <span className="flex items-center gap-1 text-[10.5px] rounded px-2 py-1"
                                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.6)" }}>
                                <Hash className="w-2.5 h-2.5 opacity-60" />{user.quizStats?.totalQuizzesTaken ?? 0} Quizzes
                            </span>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-3">
                        <div className="w-[46px] h-[46px] rounded-full bg-white/10 animate-pulse" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 bg-white/10 rounded animate-pulse w-3/4" />
                            <div className="h-2.5 bg-white/10 rounded animate-pulse w-1/2" />
                        </div>
                    </div>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4">
                <p className="text-[10px] font-medium uppercase tracking-[1.2px] px-2 mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>Menu</p>
                <div className="flex flex-col gap-0.5">
                    {navItems.map(({ href, label, icon: Icon, iconBg, iconColor }) => {
                        const active = pathname === href || pathname.startsWith(href + "/");
                        return (
                            <Link key={href} href={href}
                                className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-150",
                                    !active && "hover:bg-white/5")}
                                style={{ background: active ? "#7C4A2D" : undefined, color: active ? "#fff" : "rgba(255,255,255,0.55)" }}>
                                <div className={cn("w-[18px] h-[18px] rounded flex items-center justify-center flex-shrink-0", iconBg)}>
                                    <Icon className={cn("w-[14px] h-[14px]", active ? "text-white" : iconColor)} />
                                </div>
                                {label}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Bottom */}
            <div className="px-3 py-4 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <a href="#" className="w-full flex items-center gap-2.5 px-3 py-[9px] rounded-lg text-[13px] transition-colors hover:bg-white/5 mb-0.5"
                    style={{ color: "rgba(255,255,255,0.4)" }}>
                    <HelpCircle className="w-[15px] h-[15px]" />Help Center
                </a>
                <button onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-[9px] rounded-lg text-[13px] transition-colors hover:bg-red-500/10 group"
                    style={{ color: "rgba(255,255,255,0.4)" }}>
                    <LogOut className="w-[15px] h-[15px] group-hover:text-red-400 transition-colors" />
                    <span className="group-hover:text-red-400 transition-colors">Logout</span>
                </button>
            </div>
        </aside>
    );
}