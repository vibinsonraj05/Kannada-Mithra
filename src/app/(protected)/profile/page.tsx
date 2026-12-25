
"use client";
import { useTheme } from "@/components/ThemeProvider";
import Navbar from "@/components/navbar";
import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { uiLanguages, type UiLanguageCode } from "@/lib/ui-languages";
import type { UiCopyKey } from "@/lib/ui-copy";

export default function ProfilePage() {
  const [username, setUsername] = useState("Kannada Learner");
  const [isEditing, setIsEditing] = useState(false);
  const { darkMode, toggleTheme } = useTheme();
  const [photo, setPhoto] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [languageBusy, setLanguageBusy] = useState(false);
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    fetch("/api/auth/me").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (result.user?.name) setUsername(result.user.name);
      if (result.user?.profileImage) setPhoto(result.user.profileImage);
    }).catch(() => undefined);
  }, []);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth");
    router.refresh();
  }

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage(t("Choose an image smaller than 2 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      await saveProfile({ profileImage: reader.result });
    };
    reader.readAsDataURL(file);
  }

  async function saveProfile(extra: { profileImage?: string } = {}) {
    setProfileBusy(true);
    setProfileMessage("");
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: username, ...extra }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(t((result.error ?? "Could not save your profile.") as UiCopyKey));
      setUsername(result.user.name);
      setPhoto(result.user.profileImage ?? "");
      setIsEditing(false);
      setProfileMessage(t("Profile saved."));
    } catch (error) {
      setProfileMessage(error instanceof Error ? t(error.message as UiCopyKey) : t("Could not save your profile."));
    } finally {
      setProfileBusy(false);
    }
  }

  async function saveLanguage(nextLanguage: UiLanguageCode) {
    const previousLanguage = language;
    setLanguage(nextLanguage);
    setLanguageBusy(true);
    setProfileMessage("");
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLanguage: nextLanguage }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save your language preference.");
      setProfileMessage(t("Language preference saved."));
    } catch {
      setLanguage(previousLanguage);
      setProfileMessage(t("Could not save your language preference."));
    } finally {
      setLanguageBusy(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setPasswordBusy(true);
    setPasswordMessage("");
    const form = new FormData(formElement);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    if (newPassword !== confirmPassword) {
      setPasswordMessage(t("The new passwords do not match."));
      setPasswordBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(t((result.error ?? "Could not update your password.") as UiCopyKey));
      formElement.reset();
      setPasswordMessage("Password updated successfully.");
    } catch (error) {
      setPasswordMessage(error instanceof Error ? t(error.message as UiCopyKey) : t("Could not update your password."));
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <main
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-[#102F28]" : "bg-[#F8EEDC]"
      }`}
    >
      <Navbar/>

      <div className="mx-auto max-w-6xl px-6 pb-4 pt-24 md:h-screen md:pb-4">

       

        {/* Two equal-sized containers */}
        <div className="grid grid-cols-1 items-stretch gap-5 md:h-[calc(100svh-7rem)] md:min-h-0 md:grid-cols-2">

          {/* LEFT: PROFILE */}
          <section className="flex min-h-[480px] flex-col items-center justify-center rounded-3xl bg-[#173F35] px-6 py-6 text-center text-white shadow-lg md:min-h-0 md:py-5">

            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#E8D5AD]">
              {t("Personal Information")}
            </p>

            {/* Profile photo */}
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#B58A45] bg-[#E7EFE8] text-4xl text-[#173F35]">
              {photo ? (
                <img
                  src={photo}
                  alt={t("Profile photo")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span aria-label={t("No profile photo")}>{username.trim().charAt(0).toUpperCase()}</span>
              )}
            </div>

            <label className="mt-3 cursor-pointer rounded-full bg-[#E8D5AD] px-5 py-2 text-xs font-semibold text-[#173F35] transition hover:bg-white">
              {t("Change Photo")}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </label>

            {/* Username */}
            <div className="mt-5 w-full max-w-sm">
              <label className="mb-3 block text-left text-xs font-semibold tracking-widest text-[#E8D5AD]">
                {t("DISPLAY NAME")}
              </label>

              {isEditing ? (
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={30}
                  className="w-full rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#26372F] outline-none"
                />
              ) : (
                <div className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold">
                  {username}
                </div>
              )}

              <button
                onClick={() => isEditing ? void saveProfile() : setIsEditing(true)}
                disabled={profileBusy}
                className="mt-3 w-full rounded-xl bg-[#B58A45] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#9D7437] disabled:opacity-60"
              >
                {profileBusy ? t("Saving…") : isEditing ? t("Save Changes") : t("Edit Profile")}
              </button>
              {profileMessage && <p role="status" className="mt-3 text-xs text-[#E8D5AD]">{profileMessage}</p>}
            </div>

            <p className="mt-4 text-[10px] tracking-[0.2em] text-[#E8D5AD]">
              KANNADAMITRA
            </p>
          </section>

          {/* RIGHT: SETTINGS */}
          <section
            className={`flex min-h-[480px] flex-col justify-between rounded-3xl px-6 py-6 shadow-lg md:min-h-0 md:px-7 md:py-6 ${
              darkMode
                ? "bg-[#173F35] text-white"
                : "bg-[#FFF9EF] text-[#26372F]"
            }`}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B58A45]">
                {t("Preferences")}
              </p>

              <h2 className="mt-1.5 text-xl font-bold">
                {t("Account Settings")}
              </h2>

              <p className="mt-1 text-xs opacity-60">
                {t("Manage your app and account preferences.")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 border-y border-current/15 py-4 sm:grid-cols-2 sm:gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold">
                    {t("App Theme")}
                  </h3>

                  <p className="mt-1 text-xs opacity-60">
                    {t("Choose your preferred appearance.")}
                  </p>
                </div>

                <button
                 onClick={toggleTheme}
                  aria-label={t("Toggle dark mode")}
                  aria-pressed={darkMode}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    darkMode ? "bg-[#B58A45]" : "bg-[#A7AA9B]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      darkMode ? "left-6" : "left-1"
                    }`}
                  />
                </button>
                </div>

                <p className="mt-2 text-[10px] font-medium text-[#B58A45]">
                  {t("Current theme: {theme}", { theme: t(darkMode ? "Dark" : "Light") })}
                </p>
              </div>

              <div>
                <label htmlFor="preferred-language" className="text-sm font-semibold">{t("Preferred language")}</label>
                <p className="mt-1 text-xs opacity-60">{t("Choose the language used throughout the app.")}</p>
                <select id="preferred-language" value={language} disabled={languageBusy} onChange={(event) => void saveLanguage(event.target.value as UiLanguageCode)} className="mt-2 w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#B58A45]">
                  {uiLanguages.map((item) => <option key={item.code} value={item.code}>{t(item.name as UiCopyKey)}</option>)}
                </select>
              </div>
            </div>

            {/* Password */}
            <div className="border-b border-current/15 py-4">
              <h3 className="text-sm font-semibold">
                {t("Change Password")}
              </h3>

              <p className="mt-1 text-xs opacity-60">
                {t("Update your account password to keep your account secure.")}
              </p>

              <form onSubmit={changePassword} className="mt-3 grid gap-2 sm:grid-cols-2">
                <input name="currentPassword" type="password" autoComplete="current-password" required placeholder={t("Current password")} className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#B58A45] sm:col-span-2" />
                <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required placeholder={t("New password (8+ characters)")} className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#B58A45]" />
                <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required placeholder={t("Confirm new password")} className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#B58A45]" />
                <button disabled={passwordBusy} className="w-fit rounded-lg bg-[#B58A45] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#9D7437] disabled:opacity-60">
                  {passwordBusy ? t("Updating…") : t("Update password")}
                </button>
                {passwordMessage && <p role="status" className={`text-xs sm:col-span-2 ${passwordMessage.includes("successfully") ? "text-emerald-600" : "text-red-500"}`}>{passwordMessage}</p>}
              </form>
            </div>

            {/* Sign out */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <h3 className="text-sm font-semibold text-red-500">{t("Sign Out")}</h3>
                <p className="mt-1 text-xs opacity-60">{t("Sign out of your KannadaMitra account.")}</p>
              </div>
              <button onClick={signOut} className="shrink-0 rounded-lg bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-500 transition hover:bg-red-500/20">
                {t("Sign out of KannadaMitra")}
              </button>
            </div>
          </section>

        </div>

        {/* Footer */}
        <footer className="mt-4 text-center md:hidden">
          <p
            className={`text-xs ${
              darkMode ? "text-white/50" : "text-[#8A8B7D]"
            }`}
          >
            © 2026 KannadaMitra. {t("Your journey to learning Kannada.")}
          </p>
        </footer>

      </div>
    </main>
  );
}
