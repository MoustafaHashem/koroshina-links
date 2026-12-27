import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const [courses, reviews] = await Promise.all([
      prisma.courseRegistration.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.feedback.findMany({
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

    return NextResponse.json({
      admin: session.username,
      summary: {
        totalCourses,
        totalReviews,
        averageRating,
      },
      courses,
      reviews,
    });
  } catch (error) {
    console.error("Admin dashboard fetch error:", error);
    return NextResponse.json(
      { error: "تعذر تحميل بيانات لوحة التحكم" },
      { status: 500 }
    );
  }
}
