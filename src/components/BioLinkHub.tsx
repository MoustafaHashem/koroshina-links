"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Sparkles, Star } from "lucide-react";
import FeedbackModal from "@/components/FeedbackModal";
import { BRAND_FACEBOOK_URL, BRAND_INSTAGRAM_URL } from "@/lib/phone";

export default function BioLinkHub() {
  const router = useRouter();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  // 3-second secret long-press state for Logo Medallion -> /admin
  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);

  const clearLongPress = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    pointerStartRef.current = null;
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => clearLongPress();
  }, []);

  const handleLogoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    clearLongPress();
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    const startedAt = Date.now();

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= 450) {
        const pct = Math.min(100, ((elapsed - 450) / 2550) * 100);
        setHoldProgress(pct);
      }
    }, 50);

    pressTimerRef.current = setTimeout(() => {
      clearLongPress();
      router.push("/admin");
    }, 3000);
  };

  const handleLogoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = Math.abs(e.clientX - pointerStartRef.current.x);
    const dy = Math.abs(e.clientY - pointerStartRef.current.y);
    if (dx > 10 || dy > 10) {
      clearLongPress();
    }
  };

  const ringCircumference = 2 * Math.PI * 76;
  const ringOffset =
    ringCircumference - (holdProgress / 100) * ringCircumference;

  return (
    <main className="relative isolate min-h-screen w-full overflow-x-hidden">
      {/* Full-screen Fixed Collage Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/background.jpeg')" }}
      />

      {/* Warm Cream Frosted Veil */}
      <div
        aria-hidden="true"
        className="bio-veil pointer-events-none fixed inset-0 z-[1]"
      />

      {/* Centered Mobile-First Content Container */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[430px] flex-col items-center justify-center px-5 py-9 sm:py-12">
        {/* 1. Glowing Logo Medallion with Secret 3-Second Admin Trigger */}
        <div className="relative mb-5 flex items-center justify-center">
          <div
            onPointerDown={handleLogoPointerDown}
            onPointerUp={clearLongPress}
            onPointerLeave={clearLongPress}
            onPointerCancel={clearLongPress}
            onPointerMove={handleLogoPointerMove}
            onContextMenu={(e) => e.preventDefault()}
            className="medallion-glow relative flex h-44 w-44 cursor-pointer select-none items-center justify-center overflow-hidden rounded-full border-[2.5px] border-[#C9A24D] bg-[#FFFDF9] p-3 touch-pan-y sm:h-48 sm:w-48"
            aria-label="شعار Koroshina by Dina Omar"
          >
            <img
              src="/images/logo.png"
              alt="Koroshina by Dina Omar — Keep It Simple"
              draggable={false}
              className="pointer-events-none h-full w-full select-none object-contain"
            />
          </div>

          {/* Subtle Secret Long-Press Gold Progress Ring */}
          {holdProgress > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] -rotate-90"
              viewBox="0 0 160 160"
            >
              <circle
                cx="80"
                cy="80"
                r="76"
                fill="none"
                stroke="#C9A24D"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
          )}
        </div>

        {/* 2. Warm Bio */}
        <header className="mb-5 text-center">
          <h1 className="text-[20px] font-extrabold leading-relaxed tracking-tight text-[#2D2430] drop-shadow-[0_1px_8px_rgba(250,247,242,0.95)] sm:text-[22px]">
            بدأنا معاكوا من 2017 ومكملين بيكو إن شاء الله 😍❤️
          </h1>
        </header>

        {/* 3. Minimalist Social Icons Row (Facebook & Instagram) */}
        <nav
          aria-label="حسابات التواصل الاجتماعي"
          className="mb-7 flex items-center justify-center gap-7"
        >
          {/* Facebook */}
          <a
            href={BRAND_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="فيسبوك Koroshina"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#3B1D4A] transition duration-200 hover:-translate-y-0.5 hover:bg-white/75 hover:text-[#5B2C6F] active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M14.5 8h-1.8c-1 0-1.7.7-1.7 1.8V12h-1.8v2.5H11V21h2.7v-6.5h2.2l.4-2.5h-2.6v-1.5c0-.5.2-.8.9-.8h1.7V8z" />
            </svg>
          </a>

          {/* Instagram */}
          <a
            href={BRAND_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="إنستجرام Koroshina"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#3B1D4A] transition duration-200 hover:-translate-y-0.5 hover:bg-white/75 hover:text-[#5B2C6F] active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          </a>
        </nav>

        {/* 4. Main Action Pill Buttons */}
        <section
          aria-label="الروابط الرئيسية"
          className="flex w-full flex-col gap-4"
        >
          {/* Button 1: Course Registration */}
          <Link
            href="/course"
            className="group flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] bg-gradient-to-l from-[#5B2C6F] to-[#3B1D4A] px-5 py-4 text-right shadow-[0_8px_24px_rgba(59,29,74,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.985]"
          >
            <span className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A24D]/15 text-[#E9C77B]">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-[14.5px] font-extrabold leading-snug text-[#F6E7C1]">
                  التسجيل في كورس الكروشيه (Koroshina Classes)
                </span>
                <span className="mt-0.5 text-[11.5px] font-medium text-[#FAF7F2]/80">
                  احجزي مكانك وتعلّمي فن الكروشيه من الصفر مع دينا عمر
                </span>
              </span>
            </span>
            <ChevronLeft className="h-5 w-5 shrink-0 text-[#C9A24D] transition group-hover:-translate-x-1" />
          </Link>

          {/* Button 2: Bazaar & Craft Feedback Modal */}
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="frosted-surface group flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] px-5 py-4 text-right text-[#2D2430] shadow-[0_6px_22px_rgba(45,36,48,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#FFFDF9] active:scale-[0.985]"
          >
            <span className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A24D]/15 text-[#3B1D4A]">
                <Star className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-[14.5px] font-extrabold leading-snug text-[#2D2430]">
                  شاركينا رأيك في شغلنا والبازار ⭐
                </span>
                <span className="mt-0.5 text-[11.5px] font-semibold text-[#2D2430]/75">
                  دفء كلماتكنّ التي تُلهم شغفنا وتملأ قلوبنا سعادة
                </span>
              </span>
            </span>
            <ChevronLeft className="h-5 w-5 shrink-0 text-[#5B2C6F]/70 transition group-hover:-translate-x-1" />
          </button>
        </section>
      </div>

      {/* Bazaar & Craft Feedback Modal */}
      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </main>
  );
}
