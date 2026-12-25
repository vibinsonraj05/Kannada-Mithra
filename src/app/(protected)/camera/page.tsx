
"use client";

import { useRef, useState, useEffect } from "react";
import type { ChangeEvent } from "react";

import {
  Camera,
  Upload,
  Image as ImageIcon,
  Languages,
  RotateCcw,
  Loader2,
  Volume2,
  Copy,
  X,
  Sparkles,
} from "lucide-react";

import Navbar from "@/components/navbar";
import "./camera.css";
import { useLanguage } from "@/components/LanguageProvider";
import type { UiCopyKey } from "@/lib/ui-copy";

type CameraResult = {
  extractedText?: string;
  kannada?: string;
  kanenglish?: string;
};

export default function CameraPage() {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [preview, setPreview] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CameraResult | null>(null);
  const [error, setError] = useState("");

  // Attach the camera stream after the video element has rendered.
  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;

      videoRef.current.play().catch((err) => {
        console.error("Video playback error:", err);
        setError("Camera opened, but the preview could not start.");
      });
    }
  }, [cameraOn]);

  // Stop camera when the component unmounts.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  // Start camera.
  async function startCamera() {
    try {
      setError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          t("Camera access is not supported. Please use localhost or HTTPS.")
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOn(true);
    } catch (err) {
      console.error("Camera error:", err);

      setError(
        err instanceof Error
          ? t(err.message as UiCopyKey)
          : t("Unable to access the camera. Please check browser permissions.")
      );
    }
  }

  // Stop camera.
  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  // Capture photo from live camera.
  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setError(t("Camera is not ready yet. Please wait a moment and try again."));
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError(t("Unable to capture the photo. Please try again."));
      return;
    }

    context.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/jpeg", 0.9);

    setPreview(imageData);
    setResult(null);
    setError("");

    stopCamera();
  }

  // Upload image.
  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(t("Please select an image file."));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(t("Please choose an image smaller than 10 MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreview(reader.result);
        setResult(null);
        setError("");
        stopCamera();
      }
    };

    reader.onerror = () => {
      setError(t("Unable to read this image. Please try another file."));
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  // Send image to Gemini API.
  async function translateImage() {
    if (!preview) {
      setError(t("Please capture or upload an image first."));
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/camera", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: preview,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t("Image translation failed."));
      }

      setResult(data);
    } catch (err) {
      console.error("Translation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : t("Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }

  // Clear image and results.
  function clearPhoto() {
    setPreview("");
    setResult(null);
    setError("");
    stopCamera();

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  // Copy text.
  async function copyText(text: string) {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError(t("Could not copy text."));
    }
  }

  // Speak Kannada translation.
  function speakKannada() {
    if (!result?.kannada) return;

    if (!("speechSynthesis" in window)) {
      setError(t("Speech playback is not supported in this browser."));
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(result.kannada);
    utterance.lang = "kn-IN";
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  return (
    <main className="camera-screen">
      <Navbar />

      <div className="camera-content">
        <header className="camera-intro">
          <span className="camera-eyebrow">
            <Sparkles size={15} /> {t("SMART VISUAL TRANSLATOR")}
          </span>

          

          <p>
            {t("Capture any signboard, menu, document or text. Let KannadaMitra translate it for you.")}
          </p>
        </header>

        <div className="camera-layout">
          {/* LEFT: CAMERA AND UPLOAD */}
          <section className="camera-card">
            <div className="camera-card-heading">
              <div>
                <span className="camera-step">{t("STEP 01")}</span>
                <h2>{t("Capture your text")}</h2>
              </div>

              <span className="camera-icon">
                <Camera size={21} />
              </span>
            </div>

            <div className="camera-preview">
              {cameraOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="camera-video"
                />
              ) : preview ? (
                <img
                  src={preview}
                  alt={t("Selected image")}
                  className="camera-image"
                />
              ) : (
                <div className="camera-empty">
                  <div className="camera-empty-icon">
                    <ImageIcon size={34} />
                  </div>

                  <h3>{t("Your camera preview")}</h3>

                  <p>
                    {t("Capture a photo or upload an image to begin.")}
                  </p>
                </div>
              )}

              {preview && !cameraOn && (
                <button
                  className="camera-remove"
                  onClick={clearPhoto}
                  aria-label={t("Remove image")}
                  type="button"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <canvas
              ref={canvasRef}
              className="hidden-canvas"
            />

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              hidden
            />

            <div className="camera-controls">
              {!cameraOn ? (
                <button
                  className="camera-primary"
                  onClick={startCamera}
                  type="button"
                >
                  <Camera size={18} />
                  {t("Open camera")}
                </button>
              ) : (
                <>
                  <button
                    className="camera-primary"
                    onClick={capturePhoto}
                    type="button"
                  >
                    <Camera size={18} />
                    {t("Capture photo")}
                  </button>

                  <button
                    className="camera-secondary"
                    onClick={stopCamera}
                    type="button"
                  >
                    <X size={17} />
                    {t("Close camera")}
                  </button>
                </>
              )}

              {!cameraOn && (
                <button
                  className="camera-secondary"
                  onClick={() => fileRef.current?.click()}
                  type="button"
                >
                  <Upload size={18} />
                  {t("Upload image")}
                </button>
              )}
            </div>

            {preview && (
              <button
                className="camera-translate"
                onClick={translateImage}
                disabled={loading}
                type="button"
              >
                {loading ? (
                  <>
                    <Loader2
                      className="camera-spin"
                      size={19}
                    />
                    {t("Reading and translating...")}
                  </>
                ) : (
                  <>
                    <Languages size={19} />
                    {t("Translate with AI")}
                  </>
                )}
              </button>
            )}

            <p className="camera-hint">
              {t("Supports JPG, PNG and WEBP · Maximum 10 MB")}
            </p>
          </section>

          {/* RIGHT: TRANSLATION RESULTS */}
          <section className="camera-card result-card">
            <div className="camera-card-heading">
              <div>
                <span className="camera-step">{t("STEP 02")}</span>
                <h2>{t("Your Kannada translation")}</h2>
              </div>

              <span className="camera-icon">
                <Languages size={21} />
              </span>
            </div>

            {!result ? (
              <div className="result-empty">
                <div className="result-empty-icon">
                  <Languages size={32} />
                </div>

                <h3>{t("Your translation appears here")}</h3>

                <p>
                  {t("Once your image is processed, extracted text, Kannada translation and pronunciation will appear here.")}
                </p>
              </div>
            ) : (
              <div className="camera-result">
                <div className="camera-result-section">
                  <div className="camera-result-heading">
                    <span>{t("EXTRACTED TEXT")}</span>

                    <button
                      onClick={() =>
                        copyText(result.extractedText || "")
                      }
                      type="button"
                    >
                        <Copy size={14} /> {t("Copy")}
                    </button>
                  </div>

                  <p>
                    {result.extractedText || t("No text detected.")}
                  </p>
                </div>

                <div className="camera-kannada-section">
                  <div className="camera-result-heading">
                    <span>ಕನ್ನಡ · KANNADA</span>

                    <button
                      onClick={() => copyText(result.kannada || "")}
                      type="button"
                    >
                      <Copy size={14} /> {t("Copy")}
                    </button>
                  </div>

                  <p className="camera-kannada">
                    {result.kannada || "No translation available."}
                  </p>

                  <div className="camera-pronunciation">
                    <div>
                      <span>{t("PRONUNCIATION")}</span>
                      <p>
                        {result.kanenglish || t("Not available")}
                      </p>
                    </div>

                    <button
                      className="camera-audio"
                      onClick={speakKannada}
                      disabled={!result.kannada}
                      aria-label={t("Listen to Kannada")}
                      type="button"
                    >
                      <Volume2 size={19} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="camera-error" role="alert">
                {error}

                <button
                  onClick={() => setError("")}
                  aria-label={t("Dismiss error")}
                  type="button"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {result && (
              <button
                className="camera-reset"
                onClick={clearPhoto}
                type="button"
              >
                <RotateCcw size={16} />
                {t("Translate another image")}
              </button>
            )}
          </section>
        </div>

        <footer className="camera-footer">
          <Sparkles size={15} />
          {t("Powered by Gemini AI · Made for your Kannada journey")}
        </footer>
      </div>
    </main>
  );
}
