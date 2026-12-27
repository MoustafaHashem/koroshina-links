import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const [courses, reviews, wheelSpins] = await Promise.all([
      prisma.courseRegistration.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.feedback.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.wheelSpin.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const totalCourses = courses.length;
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, item) => sum + item.rating, 0) / totalReviews
            ).toFixed(1)
          )
        : 0;

    const winningSpins = wheelSpins.filter((s) => Boolean(s.couponCode));
    const totalPrizes = winningSpins.length;
    const redeemedPrizes = winningSpins.filter((s) => s.isRedeemed).length;

    return NextResponse.json({
      admin: session.username,
      summary: {
        totalCourses,
        totalReviews,
        averageRating,
        totalPrizes,
        redeemedPrizes,
        totalSpins: wheelSpins.length,
      },
      courses,
      reviews,
      wheelSpins,
    });
  } catch (error) {
    console.error("Admin dashboard fetch error:", error);
    return NextResponse.json(
      { error: "تعذر تحميل بيانات لوحة التحكم" },
      { status: 500 }
    );
  }
}
