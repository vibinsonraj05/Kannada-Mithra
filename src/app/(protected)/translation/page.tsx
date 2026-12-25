
"use client";

import { useRef, useState } from "react";
import {
  Languages,
  Mic,
  MicOff,
  Volume2,
  Copy,
  X,
  Repeat2,
  ArrowRight,
  FileText,
  Globe2,
  Loader2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import "./translation.css";
import ChatPet from "@/components/chatpet";
import { useLanguage } from "@/components/LanguageProvider";
import type { UiCopyKey } from "@/lib/ui-copy";

type Language = {
  name: string;
  code: string;
  speechCode: string;
};

type SpeechAlternative = {
  transcript: string;
};

type SpeechResult = {
  0: SpeechAlternative;
};

type SpeechEvent = {
  results: {
    length: number;
    [index: number]: SpeechResult;
  };
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const languages: Language[] = [
  { name: "Auto-detect", code: "Auto-detect", speechCode: "en-IN" },
  { name: "English", code: "English", speechCode: "en-IN" },
  { name: "Tamil", code: "Tamil", speechCode: "ta-IN" },
  { name: "Hindi", code: "Hindi", speechCode: "hi-IN" },
  { name: "Telugu", code: "Telugu", speechCode: "te-IN" },
  { name: "Malayalam", code: "Malayalam", speechCode: "ml-IN" },
  { name: "Marathi", code: "Marathi", speechCode: "mr-IN" },
  { name: "Bengali", code: "Bengali", speechCode: "bn-IN" },
  { name: "Urdu", code: "Urdu", speechCode: "ur-IN" },
  { name: "French", code: "French", speechCode: "fr-FR" },
  { name: "German", code: "German", speechCode: "de-DE" },
  { name: "Spanish", code: "Spanish", speechCode: "es-ES" },
  { name: "Arabic", code: "Arabic", speechCode: "ar-SA" },
  { name: "Japanese", code: "Japanese", speechCode: "ja-JP" },
  { name: "Chinese", code: "Chinese", speechCode: "zh-CN" },
];

export default function TranslationPage() {
  const { t } = useLanguage();
  const [input, setInput] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("Auto-detect");

  const [detectedLanguage, setDetectedLanguage] = useState("");
  const [sourceScript, setSourceScript] = useState("");
  const [sourceRomanized, setSourceRomanized] = useState("");

  const [kannada, setKannada] = useState("");
  const [kanenglish, setKanenglish] = useState("");

  const [loading, setLoading] = useState(false);
  const [preparingOriginal, setPreparingOriginal] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptRef = useRef("");
  const requestNumberRef = useRef(0);
  const prepareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedLanguage = languages.find(
    (language) => language.code === sourceLanguage
  );

  async function prepareOriginalText(text: string) {
    if (!text.trim()) return;

    const requestNumber = ++requestNumberRef.current;
    setPreparingOriginal(true);
    setError("");

    try {
      const response = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLanguage,
          mode: "original",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not prepare original text.");
      }

      if (requestNumber !== requestNumberRef.current) return;

      setDetectedLanguage(data.detectedLanguage || sourceLanguage);
      setSourceScript(data.sourceScript || text);
      setSourceRomanized(data.sourceRomanized || "");
    } catch (err) {
      if (requestNumber !== requestNumberRef.current) return;

      setError(
        err instanceof Error ? err.message : "Could not prepare original text."
      );
    } finally {
      if (requestNumber === requestNumberRef.current) {
        setPreparingOriginal(false);
      }
    }
  }

  function scheduleOriginalPreparation(text: string) {
    if (prepareTimerRef.current) {
      clearTimeout(prepareTimerRef.current);
    }

    prepareTimerRef.current = setTimeout(() => {
      prepareOriginalText(text);
    }, 700);
  }

  async function translateText() {
    if (!input.trim()) {
      setError("Please enter or speak some text first.");
      return;
    }

    if (prepareTimerRef.current) {
      clearTimeout(prepareTimerRef.current);
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: input,
          sourceLanguage,
          mode: "translate",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Translation failed.");
      }

      setDetectedLanguage(data.detectedLanguage || sourceLanguage);
      setSourceScript(data.sourceScript || input);
      setSourceRomanized(data.sourceRomanized || "");
      setKannada(data.kannada || "");
      setKanenglish(data.kanenglish || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setLoading(false);
    }
  }

  function startListening() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    if (sourceLanguage === "Auto-detect") {
      setError(t("Choose the language you’ll speak from the source-language menu first."));
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(t("Speech recognition requires Chrome or Microsoft Edge."));
      return;
    }

    setError("");
    setKannada("");
    setKanenglish("");
    setSourceScript("");
    setSourceRomanized("");
    setDetectedLanguage("");

    transcriptRef.current = "";

    const recognition = new SpeechRecognition();

    recognition.lang = selectedLanguage?.speechCode || "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechEvent) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      transcript = transcript.trim();

      transcriptRef.current = transcript;
      setInput(transcript);
      setSourceScript(transcript);

      if (transcript) {
        scheduleOriginalPreparation(transcript);
      }
    };

    recognition.onerror = (event) => {
      setError(t("Microphone error: {error}", { error: event.error }));
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;

      const finalText = transcriptRef.current.trim();

      if (finalText) {
        if (prepareTimerRef.current) {
          clearTimeout(prepareTimerRef.current);
        }

        prepareOriginalText(finalText);
      }
    };

    recognitionRef.current = recognition;
    setListening(true);

    try {
      recognition.start();
    } catch {
      setListening(false);
      setError(t("Could not start the microphone. Please try again."));
    }
  }

  function speakKannada(repeat = 1) {
    if (!kannada) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      Array(repeat).fill(kannada).join(". ")
    );

    utterance.lang = "kn-IN";
    utterance.rate = 0.85;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function speakOriginal() {
    const text = sourceRomanized || sourceScript || input;
    if (!text) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLanguage?.speechCode || "en-IN";

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  async function copyText(text: string) {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError(t("Could not copy text. Please copy it manually."));
    }
  }

  function clearInput() {
    requestNumberRef.current++;

    if (prepareTimerRef.current) {
      clearTimeout(prepareTimerRef.current);
    }

    recognitionRef.current?.stop();
    window.speechSynthesis.cancel();

    setInput("");
    setSourceScript("");
    setSourceRomanized("");
    setDetectedLanguage("");
    setKannada("");
    setKanenglish("");
    setError("");
    setPreparingOriginal(false);
    setLoading(false);
    setListening(false);
    setSpeaking(false);

    transcriptRef.current = "";
  }

  function handleInputChange(value: string) {
    requestNumberRef.current++;

    if (prepareTimerRef.current) {
      clearTimeout(prepareTimerRef.current);
    }

    setInput(value);
    setSourceScript(value);
    setSourceRomanized("");
    setDetectedLanguage("");
    setKannada("");
    setKanenglish("");
    setError("");
    setPreparingOriginal(false);

    if (value.trim()) {
      scheduleOriginalPreparation(value);
    }
  }

  function handleLanguageChange(value: string) {
    requestNumberRef.current++;

    if (prepareTimerRef.current) {
      clearTimeout(prepareTimerRef.current);
    }

    recognitionRef.current?.stop();

    setSourceLanguage(value);
    setSourceScript("");
    setSourceRomanized("");
    setDetectedLanguage("");
    setKannada("");
    setKanenglish("");
    setError("");
    setPreparingOriginal(false);
    setListening(false);
  }

  return (
    <main className="translator-screen">
      <Navbar />

      <div className="translator-content">
        <div className="translation-grid">
          {/* LEFT: SOURCE LANGUAGE */}
          <section className="translation-card">
            <div className="card-heading">
      <h2>
                <Globe2 size={21} />
                {t("Translate from")}
              </h2>

              <select
                value={sourceLanguage}
                onChange={(event) => handleLanguageChange(event.target.value)}
                className="language-select"
                aria-label={t("Select source language")}
              >
                {languages.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.code === "Auto-detect" ? t("Auto-detect (typed text)") : t(language.name as UiCopyKey)}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-wrap">
              <textarea
                value={input}
                onChange={(event) => handleInputChange(event.target.value)}
                placeholder={t("Type here or tap Speak instead...")}
                maxLength={5000}
                className="source-input"
                aria-label={t("Text to translate")}
              />

              {input && (
                <button
                  className="clear-input"
                  onClick={clearInput}
                  aria-label={t("Clear input")}
                >
                  <X size={18} />
                </button>
              )}

              <span className="character-count">{input.length}/5000</span>
            </div>

            <div className="source-details">
              <div className="detail-heading">
                <span>
                  <FileText size={15} />
                  {t("Original · {language}", { language: t((detectedLanguage || sourceLanguage) as UiCopyKey) })}
                </span>

                <button onClick={() => copyText(sourceScript || input)}>
                  <Copy size={13} /> Copy
                </button>
              </div>

              <p className="original-script">
                {sourceScript || (
                  <span className="muted-placeholder">
                    {t("Original text will appear here")}
                  </span>
                )}
              </p>

              <div className="detail-divider" />

              <div className="pronunciation-row">
                <div className="pronunciation-copy">
                  <p className="detail-label">
                    <Volume2 size={14} />
                    {t("{language} pronunciation", { language: t((detectedLanguage || sourceLanguage) as UiCopyKey) })}
                  </p>

                  <p className="pronunciation-text">
                    {preparingOriginal
                      ? t("Preparing pronunciation...")
                      : sourceRomanized || t("Pronunciation will appear here")}
                  </p>
                </div>

                <button
                  className="round-audio"
                  onClick={speakOriginal}
                  disabled={!sourceRomanized && !sourceScript && !input}
                  aria-label={t("Play original pronunciation")}
                >
                  <Volume2 size={17} />
                </button>
              </div>
            </div>

            <div className="source-footer">
              <span>{input.length}/5000 characters</span>
              <button onClick={clearInput}>{t("Clear text")}</button>
            </div>

            <div className="source-actions">
              <button
                onClick={startListening}
                className={`speak-button ${listening ? "is-listening" : ""}`}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
                {listening ? t("Stop speaking") : t("Speak instead")}
              </button>

              <button
                onClick={translateText}
                disabled={loading || !input.trim()}
                className="translate-button"
              >
                {loading ? (
                  <>
                    <Loader2 className="spin" size={18} />
                    {t("Translating...")}
                  </>
                ) : (
                  <>
                    {t("Translate to Kannada")}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>

            {listening && (
              <p className="listening-message">
                <span className="listening-dot" />
                {t("Listening in {language}... Your words appear as you speak.", { language: t((selectedLanguage?.name ?? "English") as UiCopyKey) })}
              </p>
            )}
          </section>

          {/* RIGHT: KANNADA RESULT */}
          <section className="translation-card">
            <div className="card-heading result-heading">
              <h2>
                <Languages size={22} />
                {t("Kannada translation")}
              </h2>

              <span className="kannada-pill">ಕನ್ನಡ</span>
            </div>

            <div className="result-box">
              <div className="detail-heading">
                <span>
                  <FileText size={15} />
                  {t("Kannada")}
                </span>

                <button onClick={() => copyText(kannada)}>
                  <Copy size={13} /> Copy
                </button>
              </div>

              <p className="kannada-result">
                {kannada || (
                  <span className="muted-placeholder">
                    {t("Kannada translation will appear here...")}
                  </span>
                )}
              </p>
            </div>

            <div className="kanenglish-box">
              <div className="detail-heading">
                <span>
                  <Volume2 size={15} />
                  {t("KanEnglish pronunciation")}
                </span>

                <button onClick={() => copyText(kanenglish)}>
                  <Copy size={13} /> Copy
                </button>
              </div>

              <div className="pronunciation-row">
                <p className="pronunciation-text">
                  {kanenglish || t("Kannada pronunciation will appear here")}
                </p>

                <button
                  className="round-audio"
                  onClick={() => speakKannada(1)}
                  disabled={!kannada}
                  aria-label={t("Play Kannada pronunciation")}
                >
                  <Volume2 size={17} />
                </button>
              </div>
            </div>

            <div className="result-actions">
              <button
                onClick={() => speakKannada(1)}
                disabled={!kannada}
                className="play-button"
              >
                <Volume2 size={18} />
                {t("Play")}
              </button>

              <button
                onClick={() => speakKannada(3)}
                disabled={!kannada}
                className="repeat-button"
              >
                <Repeat2 size={18} />
                {t("Repeat 3x")}
              </button>
            </div>

            {speaking && (
              <button onClick={stopSpeaking} className="stop-audio">
                {t("Stop audio")}
              </button>
            )}
          </section>
        </div>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError("")} aria-label={t("Dismiss error")}>
              <X size={15} />
            </button>
          </div>
        )}
      </div>

     <ChatPet />
    </main>
  );
}
