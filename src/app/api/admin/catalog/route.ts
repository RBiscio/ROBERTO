import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { parsePrice } from "@/lib/price";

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

    const rows = [];
    const invalid: string[] = [];
    for (const item of products) {
      if (!item.name || !item.category || item.baseCost == null || item.printCost == null) {
        continue;
      }
      const baseCost = parsePrice(item.baseCost);
      const printCost = parsePrice(item.printCost);
      if (baseCost === null || printCost === null) {
        invalid.push(`${item.name} (${item.baseCost} / ${item.printCost})`);
        continue;
      }
      rows.push({
        name: item.name,
        category: item.category,
        baseCost,
        printCost,
        stock: item.stock ? parseInt(item.stock) : 0,
      });
    }

    // Un solo prezzo non valido blocca tutta l'importazione: niente cataloghi a metà.
    if (invalid.length > 0) {
      return NextResponse.json(
        { message: `Import cancelled, invalid prices: ${invalid.join(", ")}` },
        { status: 400 }
      );
    }

    await prisma.$transaction(rows.map((data) => prisma.product.create({ data })));

    return NextResponse.json({ message: `Successfully imported ${rows.length} products` });
  } catch (error) {
    console.error("Error importing catalog:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
