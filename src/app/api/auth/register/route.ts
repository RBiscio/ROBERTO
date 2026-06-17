import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, surname, email, fiscalCode, password } = body;

    if (!name || !surname || !email || !fiscalCode || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { fiscalCode }],
      },
    });

    if (existingUser) {
      return NextResponse.json({ message: "User with this email or fiscal code already exists" }, { status: 400 });
    }

    // Force all new registrations through this endpoint to be CUSTOMER
    const assignedRole = "CUSTOMER";

    // Exception: If this is the absolute first user ever, make them ADMIN
    const userCount = await prisma.user.count();
    const finalRole = userCount === 0 ? "ADMIN" : assignedRole;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        surname,
        email,
        fiscalCode,
        password: hashedPassword,
        role: finalRole,
      },
    });

    return NextResponse.json({ message: "User created successfully" }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
