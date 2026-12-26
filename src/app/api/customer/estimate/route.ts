import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { prompt, productId } = await req.json();

    if (!prompt || !productId) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    // Mock AI Image generation and total cost calculation
    const imageUrl = `https://via.placeholder.com/400?text=${encodeURIComponent(prompt.substring(0, 20))}`;
    const totalCost = product.baseCost + product.printCost;

    const estimate = await prisma.estimate.create({
      data: {
        prompt,
        imageUrl,
        totalCost,
        userId: (session.user as any).id,
        productId,
        status: "PENDING",
      }
    });

    return NextResponse.json(estimate, { status: 201 });
  } catch (error) {
    console.error("Error creating estimate:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
