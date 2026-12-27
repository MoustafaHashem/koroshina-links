"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  Star,
  Users,
} from "lucide-react";
import { toWhatsAppNumber } from "@/lib/phone";

interface CourseItem {
  id: string;
  name: string;
  phone: string;
  area: string;
  level: string;
  source: string;
  notes: string | null;
  status: string;
  createdAt: string;
}

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  comment: string;
  canShare: boolean;
  createdAt: string;
}

interface DashboardData {
  admin: string;
  summary: {
    totalCourses: number;
    totalReviews: number;
    averageRating: number;
  };
  courses: CourseItem[];
  reviews: ReviewItem[];
}

const COURSE_STATUSES = ["جديد", "تم التواصل", "مؤكد"] as const;

function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<DashboardData | null>(null);
  const [loadingData, setLoadingData] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<"courses" | "reviews">("courses");
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});

  const fetchDashboard = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as DashboardData;
      setData(json);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchDashboard();
    }
  }, [authenticated, fetchDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "بيانات الدخول غير صحيحة");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setLoginError("تعذر الاتصال بالخادم");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
  };

  const handleCourseStatusChange = async (id: string, newStatus: string) => {
    setBusyIds((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`/api/admin/courses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                courses: prev.courses.map((c) =>
                  c.id === id ? { ...c, status: newStatus } : c
                ),
              }
            : prev
        );
      }
    } finally {
      setBusyIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  // 1. Arabic Login Screen
  if (!authenticated) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-10">
        <div className="w-full max-w-[400px] rounded-[28px] border border-[#C9A24D]/60 bg-white p-7 shadow-[0_14px_36px_rgba(59,29,74,0.08)]">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#C9A24D] bg-[#FAF7F2] p-2 shadow-sm">
              <img
                src="/images/logo.png"
                alt="Koroshina"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="mx-auto mb-1 inline-flex items-center gap-1 rounded-full bg-[#5B2C6F]/10 px-3 py-0.5 text-[11px] font-bold text-[#5B2C6F]">
              <Lock className="h-3 w-3" />
              <span>بوابة الإدارة</span>
            </div>
            <h1 className="text-xl font-extrabold text-[#3B1D4A]">
              لوحة تحكم Koroshina
            </h1>
            <p className="mt-1 text-xs text-[#2D2430]/70">
              سجّلي الدخول لإدارة حجوزات الكورس والريفيوهات
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
              >
                اسم المستخدم
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخلي اسم المستخدم"
                className="w-full rounded-xl border border-[#C9A24D]/45 bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#2D2430] outline-none transition focus:border-[#5B2C6F] focus:bg-white focus:ring-2 focus:ring-[#5B2C6F]/15"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
              >
                كلمة المرور
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#C9A24D]/45 bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#2D2430] outline-none transition focus:border-[#5B2C6F] focus:bg-white focus:ring-2 focus:ring-[#5B2C6F]/15"
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#5B2C6F] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#3B1D4A] disabled:opacity-65"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A24D]" />
                  <span>جاري تسجيل الدخول...</span>
                </>
              ) : (
                <span>تسجيل الدخول</span>
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#5B2C6F] hover:underline"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة لصفحة الروابط</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // 2. Authenticated Admin Dashboard
  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 pb-14 pt-5">
      <div className="mx-auto w-full max-w-5xl">
        {/* Top Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9A24D]/50 bg-white px-4 py-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#C9A24D] bg-[#FAF7F2] p-1">
              <img
                src="/images/logo.png"
                alt="Koroshina"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-[#3B1D4A] sm:text-lg">
                لوحة تحكم Koroshina
              </h1>
              <p className="text-xs text-[#2D2430]/65">
                أهلاً دينا ✨ متابعة الكورسات والريفيوهات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchDashboard()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24D]/50 bg-[#FAF7F2] px-3 py-2 text-xs font-bold text-[#3B1D4A] transition hover:bg-[#5B2C6F] hover:text-white"
              title="تحديث البيانات"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24D]/50 bg-[#FAF7F2] px-3 py-2 text-xs font-bold text-[#3B1D4A] transition hover:bg-[#5B2C6F] hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>الموقع</span>
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <section className="mb-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Total Course Registrations */}
          <div className="rounded-2xl border border-[#C9A24D]/50 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D2430]/70">
                إجمالي المسجلين في الكورس
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B2C6F]/10 text-[#5B2C6F]">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#3B1D4A]">
              {data?.summary.totalCourses ?? "—"}
            </p>
            <p className="mt-1 text-[11px] text-[#2D2430]/60">
              Koroshina Classes
            </p>
          </div>

          {/* Average Review Rating */}
          <div className="rounded-2xl border border-[#C9A24D]/50 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D2430]/70">
                متوسط التقييم
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C9A24D]/15 text-[#B48A30]">
                <Star className="h-4 w-4 fill-[#C9A24D] text-[#C9A24D]" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <p className="text-3xl font-extrabold text-[#3B1D4A]">
                {data ? data.summary.averageRating : "—"}
              </p>
              <span className="text-xs font-bold text-[#2D2430]/55">/ 5</span>
            </div>
            <p className="mt-1 text-[11px] text-[#2D2430]/60">
              من إجمالي {data?.summary.totalReviews ?? 0} تقييم
            </p>
          </div>
        </section>

        {/* 2 Clean Tabs */}
        <nav className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-[#C9A24D]/45 bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("courses")}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeTab === "courses"
                ? "bg-[#5B2C6F] text-white shadow-xs"
                : "text-[#3B1D4A] hover:bg-[#FAF7F2]"
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>حجوزات الكورس</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeTab === "reviews"
                ? "bg-[#5B2C6F] text-white shadow-xs"
                : "text-[#3B1D4A] hover:bg-[#FAF7F2]"
            }`}
          >
            <Star className="h-4 w-4 shrink-0" />
            <span>الريفيوهات</span>
          </button>
        </nav>

        {/* Tab Content */}
        {loadingData && !data ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#C9A24D]/40 bg-white py-16">
            <Loader2 className="h-7 w-7 animate-spin text-[#5B2C6F]" />
          </div>
        ) : activeTab === "courses" ? (
          <section className="rounded-2xl border border-[#C9A24D]/45 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="mb-4 text-base font-extrabold text-[#3B1D4A]">
              حجوزات الكورس ({data?.courses.length ?? 0})
            </h2>

            {!data || data.courses.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#2D2430]/60">
                لا توجد حجوزات كورس حتى الآن.
              </p>
            ) : (
              <div className="space-y-3">
                {data.courses.map((item) => {
                  const waUrl = `https://wa.me/${toWhatsAppNumber(
                    item.phone
                  )}?text=${encodeURIComponent(
                    `أهلاً ${item.name} 🧶 معاكِ دينا من Koroshina Classes بخصوص تسجيلك في كورس الكروشيه`
                  )}`;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#C9A24D]/35 bg-[#FAF7F2]/65 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[#3B1D4A]">
                            {item.name}
                          </span>
                          <span className="rounded-full bg-[#C9A24D]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#3B1D4A]">
                            {item.level}
                          </span>
                          <span className="rounded-full bg-[#5B2C6F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5B2C6F]">
                            {item.source}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#2D2430]/75">
                          <span dir="ltr" className="font-mono font-semibold">
                            {item.phone}
                          </span>
                          <span>• المنطقة: {item.area}</span>
                        </div>
                        {item.notes && (
                          <p className="rounded-lg bg-white/80 px-2.5 py-1.5 text-xs text-[#2D2430]/85">
                            ملاحظات: {item.notes}
                          </p>
                        )}
                        <p className="text-[11px] text-[#2D2430]/55">
                          {formatArabicDate(item.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {/* 1-Tap Green WhatsApp Button */}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`مراسلة ${item.name} عبر واتساب`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs transition hover:bg-[#1FB858] active:scale-95"
                        >
                          <MessageCircle className="h-5 w-5" />
                        </a>

                        {/* Status Dropdown */}
                        <select
                          aria-label="حالة التسجيل"
                          disabled={Boolean(busyIds[item.id])}
                          value={item.status}
                          onChange={(e) =>
                            void handleCourseStatusChange(
                              item.id,
                              e.target.value
                            )
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-bold outline-none transition ${
                            item.status === "مؤكد"
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : item.status === "تم التواصل"
                              ? "border-amber-300 bg-amber-50 text-amber-800"
                              : "border-[#C9A24D]/60 bg-white text-[#3B1D4A]"
                          }`}
                        >
                          {COURSE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section className="rounded-2xl border border-[#C9A24D]/45 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="mb-4 text-base font-extrabold text-[#3B1D4A]">
              الريفيوهات وتقييمات البازار ({data?.reviews.length ?? 0})
            </h2>

            {!data || data.reviews.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#2D2430]/60">
                لا توجد تقييمات حتى الآن.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {data.reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#C9A24D]/35 bg-[#FAF7F2]/65 p-4"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#3B1D4A]">
                          {rev.name}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-4 w-4 ${
                                s <= rev.rating
                                  ? "fill-[#C9A24D] text-[#C9A24D]"
                                  : "text-[#C9A24D]/30"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[#2D2430]/90">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#C9A24D]/20 pt-2.5 text-[11px]">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          rev.canShare
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#2D2430]/10 text-[#2D2430]/70"
                        }`}
                      >
                        {rev.canShare ? "✓ موافقة على النشر" : "رأي خاص"}
                      </span>
                      <span className="text-[#2D2430]/55">
                        {formatArabicDate(rev.createdAt)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
