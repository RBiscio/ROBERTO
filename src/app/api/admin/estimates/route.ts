import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const estimates = await prisma.estimate.findMany({
    include: {
      user: { select: { name: true, surname: true, email: true } },
      product: { select: { name: true } },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(estimates);
}
