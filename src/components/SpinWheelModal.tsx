"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import {
  Check,
  Copy,
  Gift,
  MessageCircle,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { WHEEL_SEGMENTS } from "@/lib/wheel";
import { BRAND_WHATSAPP_NUMBER, normalizeEgyptianPhone } from "@/lib/phone";

interface SpinWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SpinOutcome {
  name: string;
  phone?: string;
  prize: string;
  type?: "discount" | "gift" | "retry" | "none";
  couponCode: string | null;
  canRetry?: boolean;
  alreadyPlayed?: boolean;
}

const STORAGE_KEY = "koroshina_wheel_spin_v1";

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export default function SpinWheelModal({
  isOpen,
  onClose,
}: SpinWheelModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [outcome, setOutcome] = useState<SpinOutcome | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore previous finalized spin from localStorage if present
  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SpinOutcome;
        if (parsed && parsed.prize && !parsed.canRetry) {
          setOutcome({ ...parsed, alreadyPlayed: true });
        }
      }
    } catch {
      // Ignore storage read issues
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fireCelebration = () => {
    const colors = ["#5B2C6F", "#C9A24D", "#FAF7F2", "#3B1D4A", "#E9C77B"];
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.55 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.65 },
        colors,
      });
    }, 280);
  };

  const executeSpin = async (spinName: string, spinPhone: string) => {
    setError(null);

    if (spinName.trim().length < 2) {
      setError("من فضلك اكتبي اسمك أولاً");
      return;
    }

    const normalized = normalizeEgyptianPhone(spinPhone);
    if (!normalized) {
      setError("من فضلك أدخلي رقم موبايل مصري صحيح (مثال: 01012345678)");
      return;
    }

    setIsSpinning(true);
    setOutcome(null);

    try {
      const res = await fetch("/api/wheel/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: spinName.trim(), phone: normalized }),
      });

      const data = await res.json();

      if (res.status === 409 && data.alreadyPlayed && data.spin) {
        const existingOutcome: SpinOutcome = {
          name: data.spin.name,
          phone: normalized,
          prize: data.spin.prize,
          couponCode: data.spin.couponCode,
          alreadyPlayed: true,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(existingOutcome));
        } catch {
          // Ignore storage write errors
        }
        setOutcome(existingOutcome);
        setIsSpinning(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "حدث خطأ أثناء تشغيل العجلة، حاولي مرة أخرى");
        setIsSpinning(false);
        return;
      }

      const sliceAngle = 360 / WHEEL_SEGMENTS.length;
      const segmentCenter = (data.segmentIndex + 0.5) * sliceAngle;
      // Add subtle natural offset within +/- 22% of slice width
      const jitter = (Math.random() - 0.5) * sliceAngle * 0.44;
      const targetMod = (360 - ((segmentCenter + jitter) % 360) + 360) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const fullTurns = 5 * 360;
      const nextRotation = rotation + fullTurns + delta;

      setRotation(nextRotation);

      // Reveal outcome right after CSS spin finishes (4.4s)
      setTimeout(() => {
        const result: SpinOutcome = {
          name: data.name,
          phone: data.phone,
          prize: data.prize,
          type: data.type,
          couponCode: data.couponCode,
          canRetry: data.canRetry,
        };

        setOutcome(result);
        setIsSpinning(false);

        if (!data.canRetry) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
          } catch {
            // Ignore storage errors
          }
        }

        if (data.couponCode) {
          fireCelebration();
        }
      }, 4500);
    } catch {
      setError("تعذر الاتصال بالخادم، تأكدي من الإنترنت وحاولي مرة أخرى");
      setIsSpinning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSpinning) return;
    void executeSpin(name, phone);
  };

  const handleRetrySpin = () => {
    if (isSpinning) return;
    const retryName = outcome?.name || name;
    const retryPhone = outcome?.phone || phone;
    void executeSpin(retryName, retryPhone);
  };

  const handleCopyCode = async () => {
    if (!outcome?.couponCode) return;
    try {
      await navigator.clipboard.writeText(outcome.couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy
      const el = document.createElement("textarea");
      el.value = outcome.couponCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const whatsappRewardUrl = outcome?.couponCode
    ? `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `أهلاً دينا 🧶\nكسِبت في عجلة حظ Koroshina!\nالاسم: ${outcome.name}\nالجائزة: ${outcome.prize}\nالكود: ${outcome.couponCode}`
      )}`
    : `https://wa.me/${BRAND_WHATSAPP_NUMBER}`;

  const sliceAngle = 360 / WHEEL_SEGMENTS.length;
  const wheelSize = 300;
  const cx = wheelSize / 2;
  const cy = wheelSize / 2;
  const radius = 136;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2430]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="عجلة الخصومات والهدايا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-[#C9A24D]/70 bg-[#FAF7F2] px-5 pb-6 pt-12 shadow-2xl">
        {/* Always-visible Close Button at Top-Left */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute left-4 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-[#C9A24D]/50 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#3B1D4A] shadow-sm transition hover:bg-[#5B2C6F] hover:text-white active:scale-95"
        >
          <X className="h-4 w-4" />
          <span>إغلاق</span>
        </button>

        {/* Header */}
        <div className="mb-4 text-center">
          <div className="mx-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#5B2C6F]/10 px-3 py-1 text-xs font-bold text-[#5B2C6F]">
            <Sparkles className="h-3.5 w-3.5 text-[#C9A24D]" />
            <span>عجلة حظ Koroshina</span>
          </div>
          <h2 className="text-xl font-extrabold text-[#3B1D4A]">
            جرّبي حظك واكسبي خصم أو هدية 🎁
          </h2>
          <p className="mt-1 text-xs text-[#2D2430]/75">
            لكل رقم موبايل محاولة واحدة — وربما هدية مجانية بانتظارك!
          </p>
        </div>

        {/* Interactive SVG Wheel */}
        <div className="relative mx-auto my-3 flex w-[280px] items-center justify-center sm:w-[300px]">
          {/* Top Pointer */}
          <div className="pointer-events-none absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 drop-shadow-md">
            <svg width="32" height="36" viewBox="0 0 32 36" fill="none">
              <path
                d="M16 34L4 10C2.8 7.5 4.6 4 7.5 4H24.5C27.4 4 29.2 7.5 28 10L16 34Z"
                fill="#C9A24D"
                stroke="#3B1D4A"
                strokeWidth="2.5"
              />
              <circle cx="16" cy="11" r="3.5" fill="#FAF7F2" />
            </svg>
          </div>

          {/* Rotating Wheel */}
          <div
            className="relative h-[280px] w-[280px] sm:h-[300px] sm:w-[300px]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? "transform 4.4s cubic-bezier(0.12, 0.82, 0.16, 1)"
                : "none",
            }}
          >
            <svg
              viewBox={`0 0 ${wheelSize} ${wheelSize}`}
              className="h-full w-full drop-shadow-lg"
            >
              {/* Outer Gold Rim */}
              <circle
                cx={cx}
                cy={cy}
                r={radius + 10}
                fill="#3B1D4A"
                stroke="#C9A24D"
                strokeWidth="4"
              />

              {/* Slices */}
              {WHEEL_SEGMENTS.map((seg, i) => {
                const startAngle = i * sliceAngle;
                const endAngle = (i + 1) * sliceAngle;
                const midAngle = startAngle + sliceAngle / 2;
                const labelPos = polarToCartesian(cx, cy, radius * 0.64, midAngle);

                return (
                  <g key={seg.id}>
                    <path
                      d={describeSlice(cx, cy, radius, startAngle, endAngle)}
                      fill={seg.fillColor}
                      stroke="#C9A24D"
                      strokeWidth="1.5"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill={seg.textColor}
                      fontSize="11.5"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                      style={{ fontFamily: "var(--font-cairo), Cairo, sans-serif" }}
                    >
                      {seg.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Decorative Gold Rim Dots */}
              {Array.from({ length: 14 }).map((_, idx) => {
                const pos = polarToCartesian(
                  cx,
                  cy,
                  radius + 5,
                  (idx * 360) / 14
                );
                return (
                  <circle
                    key={idx}
                    cx={pos.x}
                    cy={pos.y}
                    r="2.4"
                    fill={idx % 2 === 0 ? "#F6E7C1" : "#C9A24D"}
                  />
                );
              })}

              {/* Center Medallion */}
              <circle
                cx={cx}
                cy={cy}
                r="26"
                fill="#FAF7F2"
                stroke="#C9A24D"
                strokeWidth="3.5"
              />
              <circle cx={cx} cy={cy} r="20" fill="#5B2C6F" />
              <text
                x={cx}
                y={cy + 1}
                fill="#F6E7C1"
                fontSize="16"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                👑
              </text>
            </svg>
          </div>
        </div>

        {/* Outcome View OR Pre-Spin Form */}
        {outcome ? (
          <div className="mt-4 rounded-2xl border border-[#C9A24D]/60 bg-white/95 p-4 text-center shadow-sm">
            {outcome.canRetry ? (
              <>
                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#5B2C6F]/10 text-[#5B2C6F]">
                  <RotateCw className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-[#3B1D4A]">
                  {outcome.prize}
                </h3>
                <p className="mt-1 text-sm text-[#2D2430]/80">
                  يا بختك يا {outcome.name}! لكِ لفة إضافية مجانية الآن 🧶✨
                </p>
                <button
                  type="button"
                  onClick={handleRetrySpin}
                  disabled={isSpinning}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#5B2C6F] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#4A235A] active:scale-[0.98] disabled:opacity-60"
                >
                  <RotateCw className="h-4 w-4" />
                  <span>لفي العجلة مرة تانية</span>
                </button>
              </>
            ) : outcome.couponCode ? (
              <>
                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#C9A24D]/20 text-[#5B2C6F]">
                  <Gift className="h-5 w-5" />
                </div>
                {outcome.alreadyPlayed && (
                  <p className="mb-1 text-xs font-semibold text-[#5B2C6F]">
                    لقد جرّبتِ حظك من قبل — وهذه هي جائزتك محفوظة لكِ 💛
                  </p>
                )}
                <h3 className="text-lg font-extrabold text-[#3B1D4A]">
                  مبروك يا {outcome.name}! 🎉
                </h3>
                <p className="mt-1 text-base font-bold text-[#5B2C6F]">
                  كسبتِ: {outcome.prize}
                </p>

                {/* Unique Coupon Code */}
                <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-dashed border-[#C9A24D] bg-[#FAF7F2] px-4 py-2.5">
                  <span
                    dir="ltr"
                    className="font-mono text-lg font-extrabold tracking-wider text-[#3B1D4A]"
                  >
                    {outcome.couponCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B2C6F] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#3B1D4A] active:scale-95"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>نسخ الكود</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={whatsappRewardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#3B1D4A] px-4 py-3 text-sm font-bold text-[#FAF7F2] shadow-md transition hover:bg-[#5B2C6F] active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C9A24D]" />
                  <span>استخدمي الجائزة عبر واتساب</span>
                </a>
              </>
            ) : (
              <>
                <h3 className="text-lg font-extrabold text-[#3B1D4A]">
                  {outcome.prize}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2D2430]/80">
                  {outcome.alreadyPlayed
                    ? "هذا الرقم استخدم محاولته بالفعل — نورتينا في Koroshina ودايماً مستنيينك في البازارات الجاية 🧶💛"
                    : `نورتينا يا ${outcome.name}! حظ أوفر في المرة الجاية، ودايماً يسعدنا تواصلك معنا لطلب قطعتك المميزة 🧶💛`}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 w-full rounded-2xl border border-[#C9A24D] bg-[#FAF7F2] px-4 py-2.5 text-sm font-bold text-[#3B1D4A] transition hover:bg-[#5B2C6F] hover:text-white"
                >
                  العودة للصفحة الرئيسية
                </button>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="wheel-name"
                className="mb-1 block text-xs font-bold text-[#3B1D4A]"
              >
                الاسم
              </label>
              <input
                id="wheel-name"
                type="text"
                required
                disabled={isSpinning}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اكتبي اسمك هنا"
                className="w-full rounded-xl border border-[#C9A24D]/50 bg-white px-3.5 py-2.5 text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
              />
            </div>

            <div>
              <label
                htmlFor="wheel-phone"
                className="mb-1 block text-xs font-bold text-[#3B1D4A]"
              >
                رقم الموبايل (واتساب)
              </label>
              <input
                id="wheel-phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                required
                disabled={isSpinning}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-[#C9A24D]/50 bg-white px-3.5 py-2.5 text-right text-sm text-[#2D2430] outline-none transition placeholder:text-[#2D2430]/40 focus:border-[#5B2C6F] focus:ring-2 focus:ring-[#5B2C6F]/15"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSpinning}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C9A24D] bg-[#5B2C6F] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#4A235A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSpinning ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin text-[#C9A24D]" />
                  <span>العجلة بتلف... حظ سعيد! ✨</span>
                </>
              ) : (
                <>
                  <Gift className="h-4 w-4 text-[#C9A24D]" />
                  <span>لفي العجلة الآن 🎁</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
