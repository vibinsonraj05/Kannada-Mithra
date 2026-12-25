import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { createSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter valid account details." }, { status: 400 }); }
  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!name || name.length > 80 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: "Enter a name, valid email, and password between 8 and 128 characters." }, { status: 400 });
  }
  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password) }, select: { id: true, name: true, email: true } });
    await createSession(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with that email already exists. Try signing in." }, { status: 409 });
    }
    console.error("Account creation failed", error);
    return NextResponse.json({ error: "We couldn’t create your account right now." }, { status: 500 });
  }
}
