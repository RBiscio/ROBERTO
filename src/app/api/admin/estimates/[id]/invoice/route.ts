import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

const ALREADY_INVOICED = "Invoice already exists";
const OUT_OF_STOCK = "Product out of stock: estimate not approved";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const params = await context.params;
    const estimateId = params.id;
    const estimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: { invoice: true },
    });

    if (!estimate) return new NextResponse("Not Found", { status: 404 });
    if (estimate.invoice) return NextResponse.json({ message: ALREADY_INVOICED }, { status: 400 });

    // Generate Invoice reference (the actual PDF generation will be handled in the client for simplicity with jsPDF in this setup, or we save a generic PDF URL here)
    // Scorta, approvazione e fattura riescono insieme o non cambia nulla.
    const invoice = await prisma.$transaction(async (tx) => {
      // Le condizioni stanno negli update: reggono anche a due approvazioni nello stesso istante.
      const approved = await tx.estimate.updateMany({
        where: { id: estimateId, invoice: { is: null } },
        data: { status: "APPROVED" },
      });
      if (approved.count === 0) throw new Error(ALREADY_INVOICED);

      const sold = await tx.product.updateMany({
        where: { id: estimate.productId, stock: { gt: 0 } },
        data: { stock: { decrement: 1 } },
      });
      if (sold.count === 0) throw new Error(OUT_OF_STOCK);

      return tx.invoice.create({
        data: {
          estimateId: estimateId,
          pdfUrl: `/invoices/invoice_${estimateId}.pdf`, // Mock URL
        }
      });
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === ALREADY_INVOICED) return NextResponse.json({ message: reason }, { status: 400 });
    if (reason === OUT_OF_STOCK) return NextResponse.json({ message: reason }, { status: 409 });
    console.error("Error creating invoice:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
