"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertCircle, Globe, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import * as api from "@/lib/api";
import type { LeaderboardEntry } from "@/lib/api";

function fmtScore(n?: number) { return n != null ? `${n.toFixed(1)}%` : "—"; }
function Skeleton({ className }: { className?: string }) {
    return <div className={`animate-pulse bg-[#EDE9E4] rounded ${className}`} />;
}

const FILTERS = [
    { value: "all", label: "All Time" },
    { value: "monthly", label: "Monthly" },
    { value: "weekly", label: "Weekly" },
    { value: "24h", label: "Today" },
] as const;

type Filter = typeof FILTERS[number]["value"];

const PODIUM_COLORS = [
    { bg: "#C0C8D8", text: "#6A7689", height: 60, size: 52 },
    { bg: "linear-gradient(180deg,#F0C040,#D4A017)", text: "#7A5000", height: 82, size: 62 },
    { bg: "linear-gradient(180deg,#E8A06A,#CD7F32)", text: "#7A4010", height: 46, size: 48 },
];
const PODIUM_ORDER = [1, 0, 2]; // silver, gold, bronze

export default function LeaderboardPage() {
    const { user, accessToken } = useAuth();

    const [scope, setScope] = useState<"global" | "regional">("global");
    const [filter, setFilter] = useState<Filter>("all");
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [userRank, setUserRank] = useState<number | string>("—");
    const [myStats, setMyStats] = useState<any>(null);

    useEffect(() => {
        if (!accessToken) return;
        const load = async () => {
            setLoading(true);
            setError("");
            try {
                const params = {
                    scope,
                    filter,
                    limit: 20,
                    ...(scope === "regional" && user?.countryCode ? { country: user.countryCode } : {}),
                };
                const [lbRes, statsRes] = await Promise.all([
                    api.getLeaderboard(params, accessToken),
                    api.getUserStats(accessToken),
                ]);
                setEntries(lbRes.leaderboard.leaderboard ?? []);
                setTotal(lbRes.leaderboard.totalParticipants ?? 0);
                setMyStats(statsRes.stats);
                const rank = statsRes.stats?.ranks?.[scope === "global" ? "global" : "regional"];
                setUserRank(rank ?? "—");
            } catch (err: any) {
                setError(err.message ?? "Failed to load leaderboard.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [accessToken, scope, filter]);

    const top3 = entries.slice(0, 3);
    const isMe = (e: LeaderboardEntry) =>
        e.user_id === (user?._id ?? user?.id) || e.username === user?.username;

    // Podium order: 2nd, 1st, 3rd
    const podium = [top3[1], top3[0], top3[2]].filter(Boolean);

    return (
        <div>
            <h1 className="font-display text-[22px] font-bold">Leaderboard</h1>
            <p className="text-[13.5px] text-muted-foreground mt-0.5 mb-6">
                See how you rank against PMP candidates worldwide.
            </p>

            {/* My Rank Banner */}
            {myStats && (
                <div className="bg-white border border-[#E8D5C4] rounded-xl p-4 mb-6 flex items-center gap-4 flex-wrap"
                    style={{ background: "linear-gradient(135deg,#FDF6F0,#FAF0E6)" }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                        style={{ background: "linear-gradient(135deg,#A0632A,#7C4A2D)" }}>
                        {user?.name?.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <p className="text-[13px] font-semibold">{user?.name}</p>
                        <p className="text-[11.5px] text-muted-foreground">{user?.country ?? "—"}</p>
                    </div>
                    {[
                        { label: "Global Rank", value: `#${myStats.ranks?.global ?? "—"}` },
                        { label: "Avg Score", value: fmtScore(myStats.statistics?.averagePercentage) },
                        { label: "Top %", value: myStats.topPercentile ? `Top ${myStats.topPercentile}` : "—" },
                        { label: "Quizzes", value: myStats.statistics?.totalQuizzesTaken ?? 0 },
                    ].map(({ label, value }) => (
                        <div key={label} className="text-center px-4 border-l border-[#E8D5C4]">
                            <p className="font-display text-[16px] font-bold" style={{ color: "#7C4A2D" }}>{value}</p>
                            <p className="text-[11px] text-muted-foreground">{label}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Filters */}
            <div className="flex items-center gap-3 mb-6 flex-wrap">
                <div className="flex gap-1 p-1 bg-white border border-border rounded-lg">
                    {(["global", "regional"] as const).map((s) => (
                        <button key={s} onClick={() => setScope(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-all"
                            style={{
                                background: scope === s ? "#7C4A2D" : "transparent",
                                color: scope === s ? "#fff" : "#7A7A7A",
                            }}>
                            {s === "global" ? <Globe className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="flex gap-1 p-1 bg-white border border-border rounded-lg">
                    {FILTERS.map(({ value, label }) => (
                        <button key={value} onClick={() => setFilter(value)}
                            className="px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-all"
                            style={{
                                background: filter === value ? "#7C4A2D" : "transparent",
                                color: filter === value ? "#fff" : "#7A7A7A",
                            }}>
                            {label}
                        </button>
                    ))}
                </div>
                <span className="text-[12px] text-muted-foreground ml-auto">{total} participants</span>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl p-4 mb-4">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </div>
            )}

            {/* Podium */}
            {!loading && top3.length >= 3 && (
                <div className="bg-white border border-border rounded-xl p-8 mb-6">
                    <div className="flex items-end justify-center gap-4">
                        {PODIUM_ORDER.map((rankIdx, i) => {
                            const entry = top3[rankIdx];
                            if (!entry) return null;
                            const { bg, text, height, size } = PODIUM_COLORS[i];
                            const ranks = [2, 1, 3];
                            return (
                                <div key={entry.user_id} className="flex flex-col items-center gap-2">
                                    <div className="relative">
                                        {i === 1 && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-sm">👑</span>}
                                        <div className="rounded-full flex items-center justify-center text-white font-bold"
                                            style={{
                                                width: size, height: size,
                                                background: "linear-gradient(135deg,#A0632A,#5C3317)",
                                                fontSize: i === 1 ? 20 : 15,
                                                ...(i === 1 ? { border: "3px solid #F5D060" } : {}),
                                            }}>
                                            {entry.name?.slice(0, 2).toUpperCase()}
                                        </div>
                                    </div>
                                    <p className="text-[12px] font-semibold text-center max-w-[80px] truncate">{entry.name}</p>
                                    <p className="text-[11px] text-muted-foreground">{fmtScore(entry.averagePercentage)}</p>
                                    <div className="rounded-t-lg flex items-center justify-center"
                                        style={{ height, width: i === 1 ? 84 : i === 0 ? 76 : 72, background: bg }}>
                                        <span className="font-display font-bold" style={{ fontSize: i === 1 ? 22 : 18, color: text }}>
                                            #{ranks[i]}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Full Table */}
            <div className="bg-white border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-[14px] font-semibold">Full Rankings</h2>
                    {loading && <Loader2 className="w-4 h-4 animate-spin" style={{ color: "#7C4A2D" }} />}
                </div>

                {loading ? (
                    <div className="space-y-3">{Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
                ) : entries.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8 text-[13px]">No data for this period yet.</p>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                            <tr className="border-b border-border">
                                {["Rank", "User", "Country", "Quizzes", "Avg Score", "Best", "Accuracy"].map((h) => (
                                    <th key={h} className="text-left py-2.5 px-3 text-[11px] font-medium text-muted-foreground uppercase tracking-[0.5px]">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry) => {
                                const mine = isMe(entry);
                                return (
                                    <tr key={entry.user_id}
                                        className={`border-b border-border/60 last:border-0 transition-colors ${mine ? "" : "hover:bg-[#FDFAF8]"}`}
                                        style={mine ? { background: "#FDF6F0" } : {}}>
                                        <td className="py-3 px-3">
                                            <div className="w-[28px] h-[28px] rounded-lg flex items-center justify-center text-[11px] font-bold"
                                                style={
                                                    mine ? { background: "#FDF6F0", color: "#7C4A2D", border: "1px solid #E8D5C4" }
                                                        : entry.rank === 1 ? { background: "#FFF4D0", color: "#B8860B" }
                                                            : entry.rank === 2 ? { background: "#F0F4FF", color: "#3A6AE0" }
                                                                : entry.rank === 3 ? { background: "#FFF0E8", color: "#C06030" }
                                                                    : { background: "#F2F2F2", color: "#666" }
                                                }>
                                                {entry.rank}
                                            </div>
                                        </td>
                                        <td className="py-3 px-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                                                    style={{ background: "linear-gradient(135deg,#A0632A,#7C4A2D)" }}>
                                                    {entry.name?.slice(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className="font-semibold">{entry.name}</span>
                                                    {mine && (
                                                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full border font-medium"
                                                            style={{ background: "#FDF6F0", color: "#7C4A2D", borderColor: "#E8D5C4" }}>You</span>
                                                    )}
                                                    <p className="text-[11px] text-muted-foreground">@{entry.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-3 text-muted-foreground">{entry.country ?? "—"}</td>
                                        <td className="py-3 px-3">{entry.totalQuizzes}</td>
                                        <td className="py-3 px-3">
                                            <span className="font-bold" style={{ color: mine ? "#7C4A2D" : undefined }}>
                                                {fmtScore(entry.averagePercentage)}
                                            </span>
                                        </td>
                                        <td className="py-3 px-3 text-muted-foreground">{fmtScore(entry.bestPercentage)}</td>
                                        <td className="py-3 px-3 text-muted-foreground">{fmtScore(entry.accuracy)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}