"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Gift,
  MessageCircle,
  Sparkles,
  Star,
} from "lucide-react";
import SpinWheelModal from "@/components/SpinWheelModal";
import FeedbackModal from "@/components/FeedbackModal";
import {
  BRAND_FACEBOOK_URL,
  BRAND_INSTAGRAM_URL,
  BRAND_WHATSAPP_NUMBER,
} from "@/lib/phone";

const CUSTOM_ORDER_TEXT =
  "أهلاً دينا، حابة أطلب قطعة كروشيه مخصصة من Koroshina 🧶";

export default function BioLinkHub() {
  const router = useRouter();
  const [wheelOpen, setWheelOpen] = useState(false);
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
      // Show subtle gold ring progress only after 450ms so normal taps feel untouched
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

  const whatsappDirectUrl = `https://wa.me/${BRAND_WHATSAPP_NUMBER}`;
  const customOrderWhatsappUrl = `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    CUSTOM_ORDER_TEXT
  )}`;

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

        {/* 2. Warm Handmade Bio */}
        <header className="mb-5 text-center">
          <h1 className="text-[22px] font-extrabold leading-snug tracking-tight text-[#2D2430] drop-shadow-[0_1px_8px_rgba(250,247,242,0.95)] sm:text-[24px]">
            غزلٌ بالحب.. ودفءٌ يُصنع خصيصاً لكِ
          </h1>
          <p className="mt-1.5 text-[13.5px] font-bold text-[#2D2430]/90 drop-shadow-[0_1px_6px_rgba(250,247,242,0.95)] sm:text-sm">
            كل قطعة حكاية شغف بدأت منذ 9 سنوات • دينا عمر
          </p>
        </header>

        {/* 3. Three Minimalist Social Icons Row */}
        <nav
          aria-label="حسابات التواصل الاجتماعي"
          className="mb-6 flex items-center justify-center gap-6"
        >
          {/* WhatsApp */}
          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="تواصلي معنا عبر واتساب"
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
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </a>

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

        {/* 4. Four Main Action Pill Buttons (Stacked Vertically) */}
        <section
          aria-label="الروابط الرئيسية"
          className="flex w-full flex-col gap-3.5"
        >
          {/* Button 1: Spin the Wheel (Highlighted Royal Purple Pill with Gold Border) */}
          <button
            type="button"
            onClick={() => setWheelOpen(true)}
            className="group relative flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] bg-gradient-to-l from-[#5B2C6F] to-[#431F54] px-5 py-3.5 text-right text-white shadow-[0_8px_24px_rgba(59,29,74,0.32)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.985]"
          >
            <span className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F6E7C1]">
                <Gift className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-[14.5px] font-extrabold leading-snug">
                  جرّبي حظك • عجلة الخصومات والهدايا 🎁
                </span>
                <span className="mt-0.5 text-[11.5px] font-medium text-[#FAF7F2]/80">
                  لفّي العجلة واكسبي خصم فوري أو هدية مجانية
                </span>
              </span>
            </span>
            <ChevronLeft className="h-5 w-5 shrink-0 text-[#E9C77B] transition group-hover:-translate-x-1" />
          </button>

          {/* Button 2: Course Registration (Deep Royal Plum Pill with Gold Accent) */}
          <Link
            href="/course"
            className="group flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] bg-[#3B1D4A] px-5 py-3.5 text-right shadow-[0_8px_24px_rgba(59,29,74,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#49245B] active:scale-[0.985]"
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

          {/* Button 3: Custom Order WhatsApp (Frosted Cream-White Glass Pill with Gold Border) */}
          <a
            href={customOrderWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="frosted-surface group flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] px-5 py-3.5 text-right text-[#2D2430] shadow-[0_6px_22px_rgba(45,36,48,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#FFFDF9] active:scale-[0.985]"
          >
            <span className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5B2C6F]/10 text-[#3B1D4A]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-[14.5px] font-extrabold leading-snug text-[#2D2430]">
                  اطلبي قطعتك المخصصة عبر واتساب
                </span>
                <span className="mt-0.5 text-[11.5px] font-semibold text-[#2D2430]/75">
                  عندك تصميم أو لون في بالك؟ ننفذه لكِ بكل حب ودفء
                </span>
              </span>
            </span>
            <ChevronLeft className="h-5 w-5 shrink-0 text-[#5B2C6F]/70 transition group-hover:-translate-x-1" />
          </a>

          {/* Button 4: Bazaar & Craft Feedback (Frosted Cream-White Glass Pill with Gold Border) */}
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="frosted-surface group flex w-full items-center justify-between rounded-full border-2 border-[#C9A24D] px-5 py-3.5 text-right text-[#2D2430] shadow-[0_6px_22px_rgba(45,36,48,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#FFFDF9] active:scale-[0.985]"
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

      {/* Interactive Spin-the-Wheel Modal */}
      <SpinWheelModal isOpen={wheelOpen} onClose={() => setWheelOpen(false)} />

      {/* Bazaar & Craft Feedback Modal */}
      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </main>
  );
}
