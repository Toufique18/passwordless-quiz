"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    TrendingUp, TrendingDown, CheckCircle, XCircle, ClipboardList,
    BarChart3, ArrowRight, Loader2, AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import * as api from "@/lib/api";
import type { LeaderboardEntry, QuizListItem } from "@/lib/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtScore(n?: number) {
    return n != null ? `${n.toFixed(1)}%` : "—";
}

function fmtDate(iso?: string) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
    return <div className={`animate-pulse bg-[#EDE9E4] rounded ${className}`} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
    const { user, accessToken, refreshUser } = useAuth();
    const stats = user?.quizStats;

    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
    const [userRank, setUserRank] = useState<number | string>("—");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!accessToken) return;

        const load = async () => {
            try {
                const [lbRes, qRes, statsRes] = await Promise.all([
                    api.getLeaderboard({ scope: "global", filter: "all", limit: 5 }, accessToken),
                    api.getUserQuizHistory(accessToken, 5, 0),
                    api.getUserStats(accessToken),
                ]);
                setLeaderboard(lbRes.leaderboard.leaderboard ?? []);
                setQuizzes(qRes.quizzes ?? []);
                setUserRank(statsRes.stats?.ranks?.global ?? "—");
                // Refresh user to get latest quizStats
                await refreshUser();
            } catch (err: any) {
                setError(err.message ?? "Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [accessToken]);

    const statCards = [
        {
            label: "Total Quizzes", value: stats?.totalQuizzesTaken ?? 0,
            sub: `${stats?.quizzesPassed ?? 0} passed`, trend: "up",
            iconBg: "#FFF4E5", iconColor: "#D4880A", icon: ClipboardList,
        },
        {
            label: "Passed", value: stats?.quizzesPassed ?? 0,
            sub: stats?.totalQuizzesTaken ? `${((stats.quizzesPassed / stats.totalQuizzesTaken) * 100).toFixed(0)}% pass rate` : "—",
            trend: "up", iconBg: "#E8F7F0", iconColor: "#1A9E5E", icon: CheckCircle,
        },
        {
            label: "Failed", value: stats?.quizzesFailed ?? 0,
            sub: `${stats?.totalQuizzesTaken ? stats.totalQuizzesTaken - (stats.quizzesPassed ?? 0) : 0} attempts`,
            trend: "down", iconBg: "#FDE8E8", iconColor: "#C23B3B", icon: XCircle,
        },
        {
            label: "Avg Score", value: fmtScore(stats?.averagePercentage),
            sub: `Best: ${fmtScore(stats?.bestPercentage)}`, trend: "up",
            iconBg: "#EEF3FF", iconColor: "#4A7CF0", icon: BarChart3,
        },
    ];

    if (error) {
        return (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl p-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </div>
        );
    }

    return (
        <div>
            <h1 className="font-display text-[22px] font-bold text-foreground">Dashboard</h1>
            <p className="text-[13.5px] text-muted-foreground mt-0.5 mb-6">
                Welcome back, {user?.name?.split(" ")[0] ?? ""}! Here&apos;s your performance overview.
            </p>

            {/* Stat Cards */}
            <div className="grid grid-cols-4 gap-3.5 mb-6">
                {statCards.map(({ label, value, sub, trend, iconBg, iconColor, icon: Icon }) => (
                    <div key={label} className="bg-white border border-border rounded-xl p-5">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3.5" style={{ background: iconBg }}>
                            <Icon className="w-[18px] h-[18px]" style={{ color: iconColor }} />
                        </div>
                        <p className="text-[12px] text-muted-foreground mb-1.5">{label}</p>
                        {loading
                            ? <Skeleton className="h-7 w-16 mb-2" />
                            : <p className="font-display text-[26px] font-bold text-foreground leading-none">{value}</p>
                        }
                        <div className={`flex items-center gap-1 mt-1.5 text-[11.5px] ${trend === "up" ? "text-emerald-600" : "text-red-500"}`}>
                            {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {loading ? <Skeleton className="h-3 w-20" /> : sub}
                        </div>
                    </div>
                ))}
            </div>

            {/* Two-column grid */}
            <div className="grid grid-cols-[1.4fr_1fr] gap-4 mb-6">
                {/* Recent Quizzes */}
                <div className="bg-white border border-border rounded-xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-display text-[14px] font-semibold">Recent Quizzes</h2>
                        <Link href="/quizzes" className="text-[12px] font-medium flex items-center gap-1" style={{ color: "#7C4A2D" }}>
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                        </div>
                    ) : quizzes.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground text-[13px]">
                            No quizzes yet.{" "}
                            <Link href="/quizzes" className="font-medium" style={{ color: "#7C4A2D" }}>Start your first quiz →</Link>
                        </div>
                    ) : (
                        <table className="w-full text-[13px]">
                            <thead>
                                <tr className="border-b border-border">
                                    {["Quiz", "Date", "Score", "Status"].map((h) => (
                                        <th key={h} className="text-left py-2 px-3 text-[11.5px] font-medium text-muted-foreground uppercase tracking-[0.5px]">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {quizzes.map((q) => (
                                    <tr key={q.quiz_code} className="border-b border-border/60 hover:bg-[#FDFAF8] transition-colors last:border-0">
                                        <td className="py-2.5 px-3 font-semibold text-foreground">{q.quiz_code}</td>
                                        <td className="py-2.5 px-3 text-muted-foreground">{fmtDate(q.started_at)}</td>
                                        <td className="py-2.5 px-3 font-bold">{fmtScore(q.percentage)}</td>
                                        <td className="py-2.5 px-3">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${q.result === "PASS" ? "bg-emerald-50 text-emerald-700" :
                                                q.result === "FAIL" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                                                }`}>
                                                {q.result === "PASS" ? "Passed" : q.result === "FAIL" ? "Failed" : "Pending"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="flex flex-col gap-4">
                    {/* Leaderboard Preview */}
                    <div className="bg-white border border-border rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3.5">
                            <h2 className="font-display text-[14px] font-semibold">Top Performers</h2>
                            <Link href="/leaderboard" className="text-[12px] font-medium flex items-center gap-1" style={{ color: "#7C4A2D" }}>
                                Full board <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                        {loading ? (
                            <div className="space-y-3">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
                        ) : leaderboard.length === 0 ? (
                            <p className="text-[13px] text-muted-foreground text-center py-4">No data yet</p>
                        ) : (
                            <div className="flex flex-col">
                                {leaderboard.slice(0, 4).map((entry, i) => (
                                    <div key={entry.user_id} className={`flex items-center gap-3 py-2.5 ${i < 3 ? "border-b border-border/60" : ""}`}>
                                        <span className={`w-[22px] text-center text-[13px] font-bold flex-shrink-0 ${entry.rank === 1 ? "text-amber-500" : entry.rank === 2 ? "text-slate-400" : entry.rank === 3 ? "text-orange-600" : "text-muted-foreground"
                                            }`}>#{entry.rank}</span>
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                                            style={{ background: "linear-gradient(135deg,#A0632A,#7C4A2D)" }}>
                                            {entry.name?.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[13px] font-semibold truncate">{entry.name}</p>
                                            <p className="text-[11px] text-muted-foreground">{entry.country}</p>
                                        </div>
                                        <span className="font-display text-[14px] font-bold" style={{ color: "#7C4A2D" }}>
                                            {fmtScore(entry.averagePercentage)}
                                        </span>
                                    </div>
                                ))}
                                {userRank !== "—" && (
                                    <div className="mt-2 pt-2 border-t border-border/60 flex items-center justify-between text-[12px]">
                                        <span className="text-muted-foreground">Your global rank</span>
                                        <span className="font-display font-bold text-[14px]" style={{ color: "#7C4A2D" }}>#{userRank}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Topic Performance */}
                    <div className="bg-white border border-border rounded-xl p-5">
                        <h2 className="font-display text-[14px] font-semibold mb-4">Performance Overview</h2>
                        {loading ? (
                            <div className="space-y-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}</div>
                        ) : stats ? (
                            <div className="flex flex-col gap-3">
                                {[
                                    { label: "Correct Answers", value: stats.totalCorrectAnswers, max: stats.totalQuestionsAnswered, color: "#1A9E5E" },
                                    { label: "Pass Rate", value: stats.quizzesPassed, max: stats.totalQuizzesTaken, color: "#7C4A2D" },
                                    { label: "Avg Score", value: stats.averagePercentage, max: 100, color: "#4A7CF0" },
                                    { label: "Best Score", value: stats.bestPercentage, max: 100, color: "#D4880A" },
                                ].map(({ label, value, max, color }) => {
                                    const pct = max > 0 ? (value / max) * 100 : 0;
                                    return (
                                        <div key={label}>
                                            <div className="flex justify-between mb-1.5 text-[12.5px]">
                                                <span className="font-medium text-foreground">{label}</span>
                                                <span className="text-muted-foreground">{max === 100 ? `${value.toFixed(1)}%` : `${value} / ${max}`}</span>
                                            </div>
                                            <div className="h-[5px] bg-border rounded-full overflow-hidden">
                                                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-[13px] text-muted-foreground text-center py-4">No quiz data yet</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}