import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isUiLanguageCode } from "@/lib/ui-languages";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid profile details." }, { status: 400 }); }
  const input = body as Record<string, unknown>;
  const data: { name?: string; profileImage?: string | null; preferredLanguage?: string } = {};
  if (input.name !== undefined) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 50) return NextResponse.json({ error: "Name must be between 1 and 50 characters." }, { status: 400 });
    data.name = name;
  }
  if (input.preferredLanguage !== undefined) {
    if (!isUiLanguageCode(input.preferredLanguage)) return NextResponse.json({ error: "Choose a supported language." }, { status: 400 });
    data.preferredLanguage = input.preferredLanguage;
  }
  if (input.profileImage !== undefined) {
    if (input.profileImage === null || input.profileImage === "") {
      data.profileImage = null;
    } else if (
      typeof input.profileImage === "string" &&
      input.profileImage.length <= 3_000_000 &&
      /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(input.profileImage)
    ) {
      data.profileImage = input.profileImage;
    } else {
      return NextResponse.json({ error: "Choose a PNG, JPEG, WebP, or GIF image up to 2 MB." }, { status: 400 });
    }
  }

  const user = await prisma.user.update({ where: { id: sessionUser.id }, data, select: { id: true, name: true, email: true, profileImage: true, preferredLanguage: true } });
  return NextResponse.json({ user });
}
