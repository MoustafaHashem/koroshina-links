import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
    const isRedeemed = Boolean(body.isRedeemed);

    const updated = await prisma.wheelSpin.update({
      where: { id },
      data: { isRedeemed },
    });

    return NextResponse.json({ success: true, spin: updated });
  } catch (error) {
    console.error("Update wheel coupon error:", error);
    return NextResponse.json(
      { error: "تعذر تحديث حالة الكوبون" },
      { status: 500 }
    );
  }
}
