import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeEgyptianPhone } from "@/lib/phone";

const ALLOWED_SOURCES = [
  "البازار",
  "إنستجرام",
  "فيسبوك",
  "عن طريق صديقة",
  "أخرى",
];

const ALLOWED_LEVELS = [
  "مبتدئة تماماً (من الصفر)",
  "أعرف الأساسيات",
  "متوسطة",
  "متقدمة",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const area = typeof body.area === "string" ? body.area.trim() : "";
    const level = typeof body.level === "string" ? body.level.trim() : "";
    const source = typeof body.source === "string" ? body.source.trim() : "";
    const otherSource =
      typeof body.otherSource === "string" ? body.otherSource.trim() : "";
    const rawNotes = typeof body.notes === "string" ? body.notes.trim() : "";
    const notes = rawNotes.length > 0 ? rawNotes : null;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "من فضلك اكتبي اسمك بالكامل" },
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

    if (!area || area.length < 2) {
      return NextResponse.json(
        { error: "من فضلك اكتبي المنطقة السكنية" },
        { status: 400 }
      );
    }

    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json(
        { error: "من فضلك اختاري مستواك في الكروشيه" },
        { status: 400 }
      );
    }

    if (!ALLOWED_SOURCES.includes(source)) {
      return NextResponse.json(
        { error: "من فضلك اختاري كيف تعرفتِ علينا" },
        { status: 400 }
      );
    }

    if (source === "أخرى" && otherSource.length < 2) {
      return NextResponse.json(
        { error: "من فضلك اكتبي كيف تعرفتِ على Koroshina" },
        { status: 400 }
      );
    }

    const finalSource = source === "أخرى" ? `أخرى: ${otherSource}` : source;

    const registration = await prisma.courseRegistration.create({
      data: {
        name,
        phone,
        area,
        level,
        source: finalSource,
        notes,
      },
    });

    return NextResponse.json(
      {
        success: true,
        registration: {
          id: registration.id,
          name: registration.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Course registration error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ التسجيل، حاولي مرة أخرى" },
      { status: 500 }
    );
  }
}
