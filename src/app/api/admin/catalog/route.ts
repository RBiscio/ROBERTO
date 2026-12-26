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

    const rows: { name: string; category: string; baseCost: number; printCost: number; stock?: number }[] = [];
    const invalid: string[] = [];
    for (const item of products) {
      const name = String(item.name ?? "").trim();
      const category = String(item.category ?? "").trim();
      const baseCost = parsePrice(item.baseCost);
      const printCost = parsePrice(item.printCost);
      const stockText = String(item.stock ?? "").trim();

      // Le righe vuote in fondo al file si ignorano; quelle incomplete vanno segnalate.
      if (![name, category, item.baseCost, item.printCost, stockText].some((v) => String(v ?? "").trim())) {
        continue;
      }
      if (!name || !category || baseCost === null || printCost === null || !/^\d{0,9}$/.test(stockText)) {
        invalid.push([name, category, item.baseCost, item.printCost, stockText].map((v) => v ?? "").join(" / "));
        continue;
      }
      // Scorta non indicata: i prodotti già presenti mantengono la loro, i nuovi partono da 0.
      rows.push({ name, category, baseCost, printCost, stock: stockText ? Number(stockText) : undefined });
    }

    // Un solo valore non valido blocca tutta l'importazione: niente cataloghi a metà.
    if (invalid.length > 0) {
      return NextResponse.json(
        { message: `Import cancelled, invalid values: ${invalid.slice(0, 10).join("; ")}${invalid.length > 10 ? ` and ${invalid.length - 10} more` : ""}` },
        { status: 400 }
      );
    }

    // Stesso nome e categoria = stesso prodotto: si aggiorna invece di duplicarlo.
    await prisma.$transaction(
      async (tx) => {
        const key = (p: { name: string; category: string }) => JSON.stringify([p.name.trim(), p.category.trim()]);
        const existing = await tx.product.findMany({ orderBy: { createdAt: "desc" } });
        const ids = new Map(existing.map((p) => [key(p), p.id]));
        for (const data of rows) {
          const id = ids.get(key(data));
          if (id) {
            await tx.product.update({ where: { id }, data });
          } else {
            const created = await tx.product.create({ data });
            ids.set(key(data), created.id);
          }
        }
      },
      { timeout: 60_000 }
    );

    return NextResponse.json({ message: `Successfully imported ${rows.length} products` });
  } catch (error) {
    console.error("Error importing catalog:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
