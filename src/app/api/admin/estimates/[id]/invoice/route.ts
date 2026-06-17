import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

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
    if (estimate.invoice) return new NextResponse("Invoice already exists", { status: 400 });

    // Approve the estimate
    await prisma.estimate.update({
      where: { id: estimateId },
      data: { status: "APPROVED" },
    });

    // Generate Invoice reference (the actual PDF generation will be handled in the client for simplicity with jsPDF in this setup, or we save a generic PDF URL here)
    const invoice = await prisma.invoice.create({
      data: {
        estimateId: estimateId,
        pdfUrl: `/invoices/invoice_${estimateId}.pdf`, // Mock URL
      }
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
