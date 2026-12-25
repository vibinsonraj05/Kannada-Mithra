
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Languages,
  Camera,
  Brain,
  UserRound,
  House,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import type { UiCopyKey } from "@/lib/ui-copy";

const navigation = [
  { name: "Home", icon: House, href: "/" },
  { name: "Translation", icon: Languages, href: "/translation" },
  { name: "Camera", icon: Camera, href: "/camera" },
  { name: "Practice", icon: Brain, href: "/practice" },
];

const profileLink = {
  name: "Profile",
  icon: UserRound,
  href: "/profile",
};

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const isActive = (href: string) => pathname === href;

  const activeClass = darkMode
    ? "border-[#B58A45]/40 bg-[#B58A45]/15 text-[#E8D5AD]"
    : "border-[#F5E2C0] bg-gradient-to-b from-[#FFF8E9] to-[#FCEACB] text-[#A94B12] shadow-sm";

  const inactiveClass = darkMode
    ? "border border-transparent text-[#D1D9D2] hover:bg-white/10 hover:text-[#E8D5AD]"
    : "border border-transparent text-[#5F625D] hover:border-[#F2E5D2] hover:bg-white/70 hover:text-[#A94B12]";

  const navBackground = darkMode
    ? "border-[#365B50] bg-[#173F35]/95"
    : "border-white/90 bg-gradient-to-b from-white/95 via-[#FFFCF5]/95 to-[#F8EEDC]/90";

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 md:px-8">
      <div
        className={`relative mx-auto flex max-w-[1500px] items-center justify-between overflow-hidden rounded-2xl border px-5 py-3 shadow-lg backdrop-blur-2xl transition-colors duration-300 ${navBackground}`}
      >
        {/* Logo */}
        <Link
          href="/"
          className={`relative z-10 shrink-0 text-xl font-extrabold tracking-tight ${
            darkMode ? "text-[#E8D5AD]" : "text-[#C94F13]"
          }`}
        >
          Kannadamitra
          <span className={darkMode ? "text-white" : "text-[#173D30]"}>.
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {navigation.map((item) => {
            const Icon = item.icon;
            const selected = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={selected ? "page" : undefined}
                className={`relative flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                  selected ? activeClass : inactiveClass
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
                {t(item.name as UiCopyKey)}
              </Link>
            );
          })}
        </nav>

        {/* Profile */}
        <Link
          href={profileLink.href}
          aria-current={isActive(profileLink.href) ? "page" : undefined}
          className={`relative z-10 hidden items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-300 md:flex ${
            isActive(profileLink.href) ? activeClass : inactiveClass
          }`}
        >
          <UserRound size={18} strokeWidth={1.8} />
          {t("Profile")}
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className={`relative z-10 rounded-xl p-2 transition md:hidden ${
            darkMode
              ? "text-[#E8D5AD] hover:bg-white/10"
              : "text-[#A94B12] hover:bg-white/70"
          }`}
          aria-label={t("Toggle navigation")}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <nav
          className={`mx-auto mt-2 max-w-[1500px] rounded-2xl border p-3 shadow-xl backdrop-blur-xl md:hidden ${
            darkMode
              ? "border-[#365B50] bg-[#173F35]"
              : "border-white bg-gradient-to-b from-white to-[#FFF8ED]"
          }`}
        >
          {[...navigation, profileLink].map((item) => {
            const Icon = item.icon;
            const selected = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={selected ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  selected
                    ? darkMode
                      ? "bg-[#B58A45]/20 text-[#E8D5AD]"
                      : "bg-[#FCEACB] text-[#A94B12] shadow-sm"
                    : darkMode
                      ? "text-[#D1D9D2] hover:bg-white/10"
                      : "text-gray-600 hover:bg-white"
                }`}
              >
                <Icon size={19} />
                {t(item.name as UiCopyKey)}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
