import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Descrittiva
  const totalEstimates = await prisma.estimate.count();
  const approvedEstimates = await prisma.estimate.count({ where: { status: "APPROVED" } });

  const totalRevenueData = await prisma.estimate.aggregate({
    _sum: { totalCost: true },
    where: { status: "APPROVED" }
  });
  const totalRevenue = totalRevenueData._sum.totalCost || 0;

  // Magazzino & Prescrittiva/Predittiva
  const products = await prisma.product.findMany({
    include: {
      estimates: { where: { status: "APPROVED" } }
    }
  });

  const lowStockThreshold = 10;
  let restockSuggestions = [];

  for (const product of products) {
    const salesVelocity = product.estimates.length; // number of approved estimates roughly equals sales
    if (product.stock < lowStockThreshold || product.stock <= salesVelocity * 0.5) { // If stock is below threshold or stock won't last half of total sales velocity
      restockSuggestions.push({
        id: product.id,
        name: product.name,
        currentStock: product.stock,
        salesVelocity: salesVelocity,
        suggestion: `Restock recommended! High sales velocity (${salesVelocity}) relative to current stock (${product.stock}).`
      });
    }
  }

  return NextResponse.json({
    totalEstimates,
    approvedEstimates,
    totalRevenue,
    restockSuggestions,
    productsSummary: products.map(p => ({ name: p.name, stock: p.stock, sold: p.estimates.length }))
  });
}
