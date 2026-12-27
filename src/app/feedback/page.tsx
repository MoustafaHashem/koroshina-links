"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Home,
  Loader2,
  Star,
} from "lucide-react";

const RATING_LABELS: Record<number, string> = {
  1: "نأسف لذلك — سنعمل على التحسين 💛",
  2: "شكراً لصراحتك، رأيك يساعدنا نطور شغلنا",
  3: "جيد — نسعى دايماً للأفضل",
  4: "رائع جداً! سعداء إن الشغل عجبك 💛",
  5: "ممتاز! كلامك بيفرح قلبنا جداً ✨❤️",
};

export default function FeedbackPage() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [canShare, setCanShare] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const activeStars = hoveredRating ?? rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating < 1 || rating > 5) {
      setError("من فضلك اختاري تقييمك بالنجوم");
      return;
    }

    if (comment.trim().length < 3) {
      setError("من فضلك اكتبي رأيك أو تجربتك مع Koroshina");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          rating,
          comment: comment.trim(),
          canShare,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ أثناء إرسال التقييم");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError("تعذر الاتصال بالخادم، تأكدي من الإنترنت وحاولي مرة أخرى");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 pb-12 pt-5">
      <div className="mx-auto w-full max-w-[460px]">
        {/* Top Navigation Bar */}
        <header className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24D]/50 bg-white px-3.5 py-2 text-xs font-bold text-[#3B1D4A] shadow-xs transition hover:bg-[#5B2C6F] hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرئيسية</span>
          </Link>

          <Link
            href="/"
            className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#C9A24D] bg-white p-1 shadow-xs"
            aria-label="Koroshina"
          >
            <img
              src="/images/logo.png"
              alt="Koroshina"
              className="h-full w-full object-contain"
            />
          </Link>
        </header>

        {submitted ? (
          <section className="rounded-[28px] border border-[#C9A24D]/60 bg-white p-8 text-center shadow-[0_12px_32px_rgba(45,36,48,0.07)]">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#C9A24D]/15 text-[#5B2C6F]">
              <CheckCircle2 className="h-9 w-9 text-[#5B2C6F]" />
            </div>
            <h1 className="text-xl font-extrabold text-[#3B1D4A]">
              شكراً من القلب ❤️
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#2D2430]/80">
              رأيك وكلامك الحلو هما أكبر دافع لينا نكمّل شغلنا بكل حب وشغف.
              سعدنا جداً بزيارتك ووجودك مع عائلة <strong>Koroshina</strong> 🧶✨
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#5B2C6F] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#3B1D4A]"
            >
              <Home className="h-4 w-4" />
              <span>العودة للصفحة الرئيسية</span>
            </Link>
          </section>
        ) : (
          <section className="rounded-[28px] border border-[#C9A24D]/60 bg-white p-6 shadow-[0_12px_32px_rgba(45,36,48,0.07)]">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5B2C6F]/10 text-[#5B2C6F]">
                <Heart className="h-6 w-6 fill-[#C9A24D] text-[#C9A24D]" />
              </div>
              <h1 className="text-xl font-extrabold text-[#3B1D4A]">
                رأيك يهمنا وبيفرحنا ❤️
              </h1>
              <p className="mt-1 text-xs text-[#2D2430]/70">
                شاركينا تجربتك مع قطع Koroshina أو زيارتك لنا في البازار
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="feedback-name"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  الاسم <span className="font-normal text-[#2D2430]/50">(اختياري)</span>
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتبي اسمك هنا"
                  className="w-full rounded-xl border border-[#C9A24D]/45 bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:bg-white focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {/* Interactive 1-5 Gold Star Rating Selector */}
              <div className="rounded-2xl border border-[#C9A24D]/40 bg-[#FAF7F2] px-4 py-4 text-center">
                <span className="mb-2.5 block text-xs font-bold text-[#3B1D4A]">
                  تقييمك للشغل والبازار
                </span>
                <div
                  className="flex items-center justify-center gap-2"
                  onMouseLeave={() => setHoveredRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStars;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        aria-label={`تقييم ${star} من 5 نجوم`}
                        className="rounded-lg p-1 transition hover:scale-110 active:scale-95"
                      >
                        <Star
                          className={`h-8 w-8 transition ${
                            filled
                              ? "fill-[#C9A24D] text-[#C9A24D] drop-shadow-xs"
                              : "fill-transparent text-[#C9A24D]/40"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs font-semibold text-[#5B2C6F]">
                  {RATING_LABELS[activeStars]}
                </p>
              </div>

              {/* Comment */}
              <div>
                <label
                  htmlFor="feedback-comment"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  اكتبي لنا رأيك أو تجربتك مع Koroshina{" "}
                  <span className="text-[#C9A24D]">*</span>
                </label>
                <textarea
                  id="feedback-comment"
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="احكيلنا إيه أكتر حاجة عجبتك في القطع أو تجربتك معانا..."
                  className="w-full resize-none rounded-xl border border-[#C9A24D]/45 bg-[#FAF7F2]/60 px-4 py-3 text-sm leading-relaxed text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:bg-white focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {/* Share Consent Checkbox */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#C9A24D]/35 bg-[#FAF7F2]/70 px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={canShare}
                  onChange={(e) => setCanShare(e.target.checked)}
                  className="h-4 w-4 accent-[#5B2C6F]"
                />
                <span className="text-xs font-semibold text-[#2D2430]">
                  أوافق على مشاركة رأيي على صفحة Koroshina
                </span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#5B2C6F] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#3B1D4A] active:scale-[0.985] disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#C9A24D]" />
                    <span>جاري إرسال التقييم...</span>
                  </>
                ) : (
                  <span>إرسال التقييم</span>
                )}
              </button>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
