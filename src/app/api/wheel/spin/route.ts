import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeEgyptianPhone } from "@/lib/phone";
import { generateCouponCode, pickWeightedSegment } from "@/lib/wheel";

const RETRY_LABEL = "حاولي تاني 🔄";

async function generateUniqueCoupon(prefix: string): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const code = generateCouponCode(prefix);
    const exists = await prisma.wheelSpin.findUnique({
      where: { couponCode: code },
      select: { id: true },
    });
    if (!exists) return code;
  }
  return `${prefix}-${Date.now().toString().slice(-4)}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "من فضلك اكتبي اسمك بشكل صحيح" },
        { status: 400 }
      );
    }

    const phone = normalizeEgyptianPhone(rawPhone);
    if (!phone) {
      return NextResponse.json(
        { error: "من فضلك أدخلي رقم موبايل مصري صحيح (مثال: 01012345678)" },
        { status: 400 }
      );
    }

    const existing = await prisma.wheelSpin.findUnique({
      where: { phone },
    });

    // If this phone already finished its spin (not a pending retry), block duplicate spin
    if (existing && existing.prize !== RETRY_LABEL) {
      return NextResponse.json(
        {
          alreadyPlayed: true,
          error: "هذا الرقم جرّب حظه من قبل! لكل رقم محاولة واحدة فقط 💛",
          spin: {
            name: existing.name,
            prize: existing.prize,
            couponCode: existing.couponCode,
            isRedeemed: existing.isRedeemed,
          },
        },
        { status: 409 }
      );
    }

    const isRetryAttempt = Boolean(existing && existing.prize === RETRY_LABEL);
    const { segment, index } = pickWeightedSegment(isRetryAttempt);

    let couponCode: string | null = null;
    if (
      (segment.type === "discount" || segment.type === "gift") &&
      segment.codePrefix
    ) {
      couponCode = await generateUniqueCoupon(segment.codePrefix);
    }

    if (isRetryAttempt && existing) {
      await prisma.wheelSpin.update({
        where: { id: existing.id },
        data: {
          name,
          prize: segment.label,
          couponCode,
        },
      });
    } else {
      await prisma.wheelSpin.create({
        data: {
          name,
          phone,
          prize: segment.label,
          couponCode,
        },
      });
    }

    return NextResponse.json({
      segmentIndex: index,
      prize: segment.label,
      type: segment.type,
      couponCode,
      canRetry: segment.type === "retry",
      phone,
      name,
    });
  } catch (error) {
    console.error("Wheel spin error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تشغيل العجلة، حاولي مرة أخرى" },
      { status: 500 }
    );
  }
}
