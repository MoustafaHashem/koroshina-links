import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES = ["جديد", "تم التواصل", "مؤكد"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await verifyAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = typeof body.status === "string" ? body.status.trim() : "";

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "حالة غير صالحة" },
        { status: 400 }
      );
    }

    const updated = await prisma.courseRegistration.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ success: true, registration: updated });
  } catch (error) {
    console.error("Update course status error:", error);
    return NextResponse.json(
      { error: "تعذر تحديث الحالة" },
      { status: 500 }
    );
  }
}
