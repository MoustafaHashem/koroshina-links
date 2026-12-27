import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const name = rawName.length > 0 ? rawName : "عميلة Koroshina";
    const rating = Number(body.rating);
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";
    const canShare = Boolean(body.canShare);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "من فضلك اختاري تقييمك بالنجوم (من 1 إلى 5)" },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3) {
      return NextResponse.json(
        { error: "من فضلك اكتبي رأيك أو تجربتك مع Koroshina" },
        { status: 400 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        name,
        rating,
        comment,
        canShare,
      },
    });

    return NextResponse.json(
      {
        success: true,
        feedback: {
          id: feedback.id,
          name: feedback.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Feedback submission error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء إرسال التقييم، حاولي مرة أخرى" },
      { status: 500 }
    );
  }
}
