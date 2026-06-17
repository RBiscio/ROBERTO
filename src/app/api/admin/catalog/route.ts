import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const products = await prisma.product.findMany();
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const products = await req.json();

    // In a real app we might validate the payload here
    let count = 0;
    for (const item of products) {
      if (!item.name || !item.category || item.baseCost == null || item.printCost == null) {
        continue;
      }
      await prisma.product.create({
        data: {
          name: item.name,
          category: item.category,
          baseCost: parseFloat(item.baseCost),
          printCost: parseFloat(item.printCost),
          stock: item.stock ? parseInt(item.stock) : 0,
        }
      });
      count++;
    }

    return NextResponse.json({ message: `Successfully imported ${count} products` });
  } catch (error) {
    console.error("Error importing catalog:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
