"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, Sparkles } from "lucide-react";
import "./auth.css";

type AuthMode = "signin" | "signup";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(mode === "signin" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Please try again.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setNotice("");
  }

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Welcome to KannadaMitra">
        <div className="auth-story-image" />
        <div className="auth-story-shade" />
        <Link href="/" className="auth-brand"><span className="auth-brand-mark"><Leaf size={19} /></span> KannadaMitra<span className="auth-brand-dot">.</span></Link>
        <div className="auth-story-copy">
          <span className="auth-eyebrow"><Sparkles size={14} /> A little Kannada goes a long way</span>
          <h1>Find your voice<br />in a new language.</h1>
          <p>Small daily moments add up to something beautiful. Let’s make Kannada part of yours.</p>
          <div className="auth-kannada" lang="kn">ನಮಸ್ಕಾರ <span>—</span> namaskāra</div>
        </div>
        <div className="auth-story-foot"><span>LEARN AT YOUR OWN PACE</span><span>01 — 03</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><span className="auth-brand-mark"><Leaf size={17} /></span> KannadaMitra<span className="auth-brand-dot">.</span></div>
          <div className="auth-heading">
            <span className="auth-overline">YOUR NEXT CHAPTER STARTS HERE</span>
            <h2>{mode === "signin" ? "Welcome back." : "Let’s get started."}</h2>
            <p>{mode === "signin" ? "Pick up where your Kannada journey left off." : "Create your account and start learning today."}</p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => changeMode("signin")}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => changeMode("signup")}>Create account</button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && <label className="auth-field"><span>Your name</span><div className="auth-input"><input name="name" autoComplete="name" placeholder="What should we call you?" required /><span className="auth-input-icon">✳</span></div></label>}
            <label className="auth-field"><span>Email address</span><div className="auth-input"><Mail size={18} /><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></div></label>
            <label className="auth-field"><span>Password</span><div className="auth-input"><LockKeyhole size={18} /><input type={showPassword ? "text" : "password"} name="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="At least 8 characters" minLength={8} required /><button className="auth-eye" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}<ArrowRight size={18} /></button>
          </form>

          <p className="auth-legal">Your account details are stored securely. Passwords are never saved as plain text.</p>
        </div>
        <footer className="auth-panel-foot"><span>© 2025 KannadaMitra</span><span>Made for curious minds <span className="auth-heart">♥</span></span></footer>
      </section>
    </main>
  );
}
