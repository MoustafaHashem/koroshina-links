"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  Home,
  Loader2,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { BRAND_WHATSAPP_NUMBER, normalizeEgyptianPhone } from "@/lib/phone";

const SOURCES = [
  "البازار",
  "إنستجرام",
  "فيسبوك",
  "عن طريق صديقة",
  "أخرى",
] as const;

const LEVELS = [
  "مبتدئة تماماً (من الصفر)",
  "أعرف الأساسيات",
  "متوسطة",
  "متقدمة",
] as const;

const GALLERY_PIECES = [
  { src: "/images/products/piece-1.jpeg", alt: "قطعة كروشيه يدوية من Koroshina" },
  { src: "/images/products/piece-2.jpeg", alt: "شغل كروشيه فاخر من Koroshina" },
  { src: "/images/products/piece-3.jpeg", alt: "تصميم هاند ميد من Koroshina" },
  { src: "/images/products/piece-4.jpeg", alt: "إبداع يدوي من Koroshina" },
];

export default function CourseRegistrationPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [level, setLevel] = useState<string>("");
  const [source, setSource] = useState<string>("");
  const [otherSource, setOtherSource] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("من فضلك اكتبي اسمك بالكامل");
      return;
    }

    const normalized = normalizeEgyptianPhone(phone);
    if (!normalized) {
      setError("من فضلك أدخلي رقم موبايل مصري صحيح (مثال: 01012345678)");
      return;
    }

    if (area.trim().length < 2) {
      setError("من فضلك اكتبي المنطقة السكنية");
      return;
    }

    if (!level) {
      setError("من فضلك اختاري مستواك في الكروشيه");
      return;
    }

    if (!source) {
      setError("من فضلك اختاري عرفتِ Koroshina إزاي");
      return;
    }

    if (source === "أخرى" && otherSource.trim().length < 2) {
      setError("من فضلك اكتبي كيف تعرفتِ على Koroshina");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalized,
          area: area.trim(),
          level,
          source,
          otherSource: source === "أخرى" ? otherSource.trim() : undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ أثناء التسجيل، حاولي مرة أخرى");
        setSubmitting(false);
        return;
      }

      setSubmittedName(name.trim());
    } catch {
      setError("تعذر الاتصال بالخادم، تأكدي من الإنترنت وحاولي مرة أخرى");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `أهلاً دينا 🧶\nسجّلت للتو في كورس Koroshina Classes\nالاسم: ${
      submittedName || name
    }\nالمنطقة: ${area}\nالمستوى: ${level}`
  )}`;

  return (
    <main className="relative isolate min-h-screen w-full overflow-x-hidden px-4 pb-12 pt-5">
      {/* Same Full-screen Fixed Collage Background as Bio-Link Page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/background.jpeg')" }}
      />

      {/* Matching Warm Cream Frosted Veil */}
      <div
        aria-hidden="true"
        className="bio-veil pointer-events-none fixed inset-0 z-[1]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[480px]">
        {/* Top Navigation Bar */}
        <header className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="frosted-surface inline-flex items-center gap-1.5 rounded-full border-2 border-[#C9A24D] px-4 py-2 text-xs font-extrabold text-[#3B1D4A] shadow-sm transition hover:bg-[#5B2C6F] hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرئيسية</span>
          </Link>

          <Link
            href="/"
            className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#C9A24D] bg-[#FFFDF9] p-1 shadow-md"
            aria-label="Koroshina"
          >
            <img
              src="/images/logo.png"
              alt="Koroshina"
              className="h-full w-full object-contain"
            />
          </Link>
        </header>

        {/* Course Intro Card (Deep Royal Plum with Warm Gold Accents) */}
        <section className="relative overflow-hidden rounded-[28px] border-2 border-[#C9A24D] bg-gradient-to-b from-[#3B1D4A]/95 to-[#4A235A]/95 p-6 text-[#FAF7F2] shadow-[0_14px_34px_rgba(59,29,74,0.28)] backdrop-blur-sm">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#C9A24D]/50 bg-white/10 px-3 py-1 text-xs font-bold text-[#F6E7C1]">
            <BookOpen className="h-3.5 w-3.5 text-[#C9A24D]" />
            <span>كورس الكروشيه التفاعلي</span>
          </div>

          <h1
            dir="ltr"
            className="text-right text-2xl font-extrabold tracking-wide text-[#F6E7C1]"
          >
            Koroshina Classes
          </h1>

          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#FAF7F2]/95">
            <li className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#C9A24D]" />
              <span>هو كورس كروشيه تفاعلي يعني هنتعلم وهنتشارك وهنلعب</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#C9A24D]" />
              <span>الكورس شامل أدوات الكروشيه وكتاب تعليمي شامل</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#C9A24D]" />
              <span>
                هنتعلم من أول إزاي نمسك الإبرة لحد ما نخرج منتج متكامل ونسعّره
              </span>
            </li>
          </ul>

          {/* Highlighted Quote Box */}
          <div className="mt-5 rounded-2xl border border-[#C9A24D]/60 bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-[13.5px] font-semibold leading-relaxed text-[#FAF7F2]">
              &ldquo;الكتاب مش بس بيعلمك، لا ده فيه صفحات ممكن تكتبي تجربتك فيها
              بحيث تبقي فاكرة كل التفاصيل الحلوة اللي عشتيها وتشوفي قد إيه تعبتي
              علشان توصلي ❤️&rdquo;
            </p>
          </div>

          {/* Mini Craft Preview Strip */}
          <div className="mt-5 grid grid-cols-4 gap-2">
            {GALLERY_PIECES.map((piece) => (
              <div
                key={piece.src}
                className="aspect-square overflow-hidden rounded-xl border border-[#C9A24D]/60 bg-[#2D1438]"
              >
                <img
                  src={piece.src}
                  alt={piece.alt}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Registration Form OR Warm Confirmation Card */}
        {submittedName ? (
          <section className="frosted-surface mt-5 rounded-[28px] border-2 border-[#C9A24D] p-7 text-center shadow-[0_12px_32px_rgba(45,36,48,0.14)]">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#5B2C6F]/10 text-[#5B2C6F]">
              <CheckCircle2 className="h-8 w-8 text-[#5B2C6F]" />
            </div>
            <h2 className="text-xl font-extrabold text-[#3B1D4A]">
              نورتينا يا {submittedName}! 🧶
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#2D2430]/85">
              تم تسجيل بياناتك بنجاح في <strong>Koroshina Classes</strong>.
              هنتواصل معاكي قريباً جداً على واتساب بكل تفاصيل المواعيد والبداية
              ❤️
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#C9A24D] bg-gradient-to-l from-[#5B2C6F] to-[#431F54] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4 text-[#C9A24D]" />
                <span>تواصلي مع دينا على واتساب</span>
              </a>

              <Link
                href="/"
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#C9A24D]/70 bg-white/90 px-5 py-3 text-sm font-bold text-[#3B1D4A] transition hover:bg-[#5B2C6F]/10"
              >
                <Home className="h-4 w-4" />
                <span>العودة للصفحة الرئيسية</span>
              </Link>
            </div>
          </section>
        ) : (
          <section className="frosted-surface mt-5 rounded-[28px] border-2 border-[#C9A24D] p-6 shadow-[0_12px_32px_rgba(45,36,48,0.14)]">
            <div className="mb-5 flex items-center gap-2">
              <Heart className="h-5 w-5 fill-[#C9A24D] text-[#C9A24D]" />
              <h2 className="text-lg font-extrabold text-[#3B1D4A]">
                احجزي مكانك في الكورس
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name (Required) */}
              <div>
                <label
                  htmlFor="course-name"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  الاسم <span className="text-[#C9A24D]">*</span>
                </label>
                <input
                  id="course-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتبي اسمك بالكامل"
                  className="w-full rounded-2xl border border-[#C9A24D]/60 bg-white/95 px-4 py-3 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {/* Phone (Required) */}
              <div>
                <label
                  htmlFor="course-phone"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  رقم الموبايل (واتساب) <span className="text-[#C9A24D]">*</span>
                </label>
                <input
                  id="course-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-2xl border border-[#C9A24D]/60 bg-white/95 px-4 py-3 text-right text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {/* Area (Required) */}
              <div>
                <label
                  htmlFor="course-area"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  المنطقة <span className="text-[#C9A24D]">*</span>
                </label>
                <input
                  id="course-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="مثال: مدينة نصر، المعادي، التجمع..."
                  className="w-full rounded-2xl border border-[#C9A24D]/60 bg-white/95 px-4 py-3 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {/* Crochet Level (Required) */}
              <div>
                <span className="mb-2 block text-xs font-bold text-[#3B1D4A]">
                  مستواك في الكروشيه <span className="text-[#C9A24D]">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LEVELS.map((lvl) => {
                    const selected = level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                          selected
                            ? "border-[#C9A24D] bg-[#5B2C6F] text-white shadow-xs"
                            : "border-[#C9A24D]/50 bg-white/90 text-[#2D2430] hover:border-[#5B2C6F]/60 hover:bg-white"
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Source (Required) + Dynamic "أخرى" Input */}
              <div>
                <span className="mb-2 block text-xs font-bold text-[#3B1D4A]">
                  عرفتنا إزاي؟ <span className="text-[#C9A24D]">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SOURCES.map((option) => {
                    const selected = source === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          setSource(option);
                          if (option !== "أخرى") setOtherSource("");
                        }}
                        className={`rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                          selected
                            ? "border-[#C9A24D] bg-[#5B2C6F] text-white shadow-xs"
                            : "border-[#C9A24D]/50 bg-white/90 text-[#2D2430] hover:border-[#5B2C6F]/60 hover:bg-white"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {source === "أخرى" && (
                  <div className="mt-2.5">
                    <label
                      htmlFor="course-other-source"
                      className="mb-1 block text-xs font-bold text-[#5B2C6F]"
                    >
                      اكتبي لنا عرفتِ Koroshina إزاي{" "}
                      <span className="text-[#C9A24D]">*</span>
                    </label>
                    <input
                      id="course-other-source"
                      type="text"
                      required
                      value={otherSource}
                      onChange={(e) => setOtherSource(e.target.value)}
                      placeholder="مثال: تيك توك، يوتيوب، إيفنت..."
                      className="w-full rounded-2xl border border-[#5B2C6F]/50 bg-white px-4 py-2.5 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
                    />
                  </div>
                )}
              </div>

              {/* Notes (Optional) */}
              <div>
                <label
                  htmlFor="course-notes"
                  className="mb-1.5 block text-xs font-bold text-[#3B1D4A]"
                >
                  ملاحظات{" "}
                  <span className="font-normal text-[#2D2430]/55">(اختياري)</span>
                </label>
                <textarea
                  id="course-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي استفسار أو مواعيد مفضلة لكِ..."
                  className="w-full resize-none rounded-2xl border border-[#C9A24D]/60 bg-white/95 px-4 py-3 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#C9A24D] bg-gradient-to-l from-[#5B2C6F] to-[#431F54] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(59,29,74,0.28)] transition hover:brightness-110 active:scale-[0.985] disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#C9A24D]" />
                    <span>جاري تأكيد التسجيل...</span>
                  </>
                ) : (
                  <span>تأكيد التسجيل في الكورس</span>
                )}
              </button>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
