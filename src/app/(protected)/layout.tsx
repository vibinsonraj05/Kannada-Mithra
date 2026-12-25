import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LanguageProvider } from "@/components/LanguageProvider";
import { isUiLanguageCode } from "@/lib/ui-languages";
import ChatPet from "@/components/chatpet";

export const instant = false;

export default function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#F8EEDC] text-[#173F35]">Loading your account…</main>}>
      <RequireSignedIn>{children}</RequireSignedIn>
    </Suspense>
  );
}

async function RequireSignedIn({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser();
  if (!user) redirect("/auth");
  const initialLanguage = isUiLanguageCode(user.preferredLanguage) ? user.preferredLanguage : "en";
  return (
    <LanguageProvider initialLanguage={initialLanguage}>
      {children}
      <ChatPet />
    </LanguageProvider>
  );
}
