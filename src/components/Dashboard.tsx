
"use client";

import {
  Languages,
  Camera,
  Brain,
  ArrowUpRight,
} from "lucide-react";

import Link from "next/link";
import Navbar from "@/components/navbar";
import { useTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";

const features = [
  {
    title: "Translate",
    subtitle: "Text and voice into Kannada",
    icon: Languages,
    lightColor: "bg-[#064E3B] text-white",
    darkColor: "bg-[#E8D5AD] text-[#102F28]",
    lightDescription: "text-emerald-100",
    darkDescription: "text-[#365B50]",
    href: "/translation",
  },
  {
    title: "Camera",
    subtitle: "Scan and translate a photo",
    icon: Camera,
    lightColor: "bg-white text-[#064E3B]",
    darkColor: "bg-[#204B40] text-[#F8EEDC]",
    lightDescription: "text-gray-500",
    darkDescription: "text-[#B8C3B8]",
    href: "/camera",
  },
  {
    title: "Practice",
    subtitle: "Improve your Kannada every day",
    icon: Brain,
    lightColor: "bg-[#FFF0D8] text-[#713F12]",
    darkColor: "bg-[#365B50] text-[#F8EEDC]",
    lightDescription: "text-amber-800",
    darkDescription: "text-[#E8D5AD]",
    href: "/practice",
  },
];

export default function Dashboard() {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const heroGradient = darkMode
    ? `linear-gradient(
        90deg,
        rgba(16,47,40,0.98) 0%,
        rgba(16,47,40,0.94) 40%,
        rgba(16,47,40,0.45) 75%,
        rgba(16,47,40,0.20) 100%
      )`
    : `linear-gradient(
        90deg,
        rgba(255,249,239,0.98) 0%,
        rgba(255,249,239,0.94) 40%,
        rgba(255,249,239,0.25) 75%,
        rgba(255,249,239,0.05) 100%
      )`;

  return (
    <>
      <Navbar />

      <main className="w-full px-0 pb-0 pt-24">
        {/* Hero Banner */}
        <section
          className={`relative isolate min-h-[calc(100svh-7rem)] w-full overflow-hidden rounded-none border-0 shadow-sm transition-colors duration-300 ${
            darkMode ? "bg-[#102F28]" : "bg-[#F8EEDC]"
          }`}
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 -z-10 bg-cover bg-[position:85%_center] md:bg-center"
            style={{
              backgroundImage: `${heroGradient}, url('/hampi-hero.png')`,
            }}
          />

          {/* Decorative Kannada Letter */}
          <div
            className={`pointer-events-none absolute right-[35%] top-5 hidden rotate-12 text-[130px] font-bold lg:block ${
              darkMode ? "text-[#D1A65E]/20" : "text-[#D8B878]/40"
            }`}
          >
            ಕ
          </div>

          {/* Welcome Content */}
          <div className="relative z-10 flex min-h-[calc(100svh-7rem)] flex-col justify-center px-5 py-6 sm:px-6 sm:py-8 md:px-16 md:py-10 lg:px-24">
            <p
              className={`mb-2 text-[10px] font-bold tracking-[0.22em] sm:mb-3 sm:text-xs sm:tracking-[0.25em] ${
                darkMode ? "text-[#D1A65E]" : "text-[#A77C35]"
              }`}
            >
              {t("YOUR KANNADAMITRA")}
            </p>

            <h1
              className={`max-w-2xl font-serif text-[2rem] font-bold leading-[1.08] sm:text-4xl md:text-5xl ${
                darkMode ? "text-[#F8EEDC]" : "text-[#164532]"
              }`}
            >
              {t("Namaskara,")}
              <br />
              {t("welcome back.")}
            </h1>

            <p
              className={`mt-2 text-sm sm:mt-3 md:text-base ${
                darkMode ? "text-[#B8C3B8]" : "text-[#716A58]"
              }`}
            >
              {t("A little Kannada goes a long way.")}
            </p>

            <div
              className={`mt-4 h-1 w-10 rounded-full sm:mt-5 sm:w-12 ${
                darkMode ? "bg-[#D1A65E]" : "bg-[#C49A48]"
              }`}
            />

            {/* Feature Cards */}
            <div className="mt-5 grid max-w-[650px] grid-cols-1 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <Link
                    key={feature.title}
                    href={feature.href}
                    className={`${
                      darkMode ? feature.darkColor : feature.lightColor
                    } group mx-0 w-1/2 rounded-xl p-2.5 text-left shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-auto sm:rounded-2xl sm:p-4`}
                  >
                    <div className="mb-1.5 flex items-center justify-between sm:mb-3">
                      <Icon size={18} className="sm:h-[23px] sm:w-[23px]" />

                      <ArrowUpRight
                        size={15}
                        className="transition group-hover:translate-x-1 group-hover:-translate-y-1 sm:h-[19px] sm:w-[19px]"
                      />
                    </div>

                    <h2 className="text-xs font-bold sm:text-base">
                      {t(feature.title as "Translate" | "Camera" | "Practice")}
                    </h2>

                    <p
                      className={`mt-0.5 text-[10px] sm:mt-1 sm:text-xs ${
                        darkMode
                          ? feature.darkDescription
                          : feature.lightDescription
                      }`}
                    >
                      {t(feature.subtitle as "Text and voice into Kannada" | "Scan and translate a photo" | "Improve your Kannada every day")}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Decorative Bottom Border */}
          <div
            className={`pointer-events-none absolute bottom-0 left-0 right-0 h-2 ${
              darkMode
                ? "bg-gradient-to-r from-[#365B50] via-[#D1A65E] to-[#102F28]"
                : "bg-gradient-to-r from-[#D4B16A] via-[#F4E4C3] to-[#064E3B]"
            }`}
          />
        </section>

        {/* Daily Learning Section */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3" />
        </section>
      </main>

    </>
  );
}
