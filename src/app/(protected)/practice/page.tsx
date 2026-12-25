
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Brain,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
  LoaderCircle,
} from "lucide-react";
import Navbar from "@/components/navbar";
import "./practice.css";
import { useLanguage } from "@/components/LanguageProvider";

type Question = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

const MAX_QUESTIONS = 20;
const MAX_RETRIES = 5;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function PracticePage() {
  const { t } = useLanguage();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingMessage, setLoadingMessage] = useState(
    t("Gemini is preparing your Kannada questions...")
  );
  const [retryCount, setRetryCount] = useState(0);

  const generatingRef = useRef(false);
  const mountedRef = useRef(true);
  const translateRef = useRef(t);

  useEffect(() => {
    translateRef.current = t;
  }, [t]);

  const generateQuiz = useCallback(async () => {
    if (generatingRef.current) return;

    generatingRef.current = true;

    setLoading(true);
    setError("");
    setLoadingMessage(translateRef.current("Gemini is preparing your Kannada questions..."));
    setRetryCount(0);

    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setAttempted(0);
    setShowResult(false);
    setFinished(false);

    try {
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
          if (!mountedRef.current) return;

          if (attempt > 0) {
            setRetryCount(attempt);
            setLoadingMessage(
              translateRef.current("AI service is busy. Retrying automatically ({retry}/{max})...", { retry: attempt, max: MAX_RETRIES })
            );

            await sleep(Math.min(2000 * Math.pow(2, attempt - 1), 15000));
          }

          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 90000);

          let response: Response;

          try {
            response = await fetch("/api/practice", {
              method: "POST",
              signal: controller.signal,
            });
          } finally {
            clearTimeout(timeout);
          }

          const data = await response.json();

          if (!response.ok) {
            const error = new Error(
              data.error || translateRef.current("Could not generate the quiz.")
            );

            (error as Error & { status?: number }).status = response.status;
            throw error;
          }

          if (
            !Array.isArray(data.questions) ||
            data.questions.length < MAX_QUESTIONS
          ) {
            throw new Error(translateRef.current("The AI returned fewer than 20 questions."));
          }

          const validQuestions = data.questions
            .slice(0, MAX_QUESTIONS)
            .filter(
              (q: Question) =>
                typeof q.question === "string" &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                typeof q.answer === "string" &&
                q.options.includes(q.answer) &&
                typeof q.explanation === "string"
            );

          if (validQuestions.length !== MAX_QUESTIONS) {
            throw new Error(translateRef.current("Some generated questions were invalid."));
          }

          if (!mountedRef.current) return;

          setQuestions(validQuestions);
          setLoadingMessage("");
          return;
        } catch (err) {
          const status = (err as Error & { status?: number }).status;

          const temporary =
            status === 503 ||
            status === 429 ||
            status === 500 ||
            status === 502 ||
            status === 504 ||
            err instanceof TypeError ||
            (err instanceof Error && err.name === "AbortError");

          console.error("Quiz generation attempt failed:", err);

          if (!temporary || attempt === MAX_RETRIES) {
            throw err;
          }
        }
      }
    } catch (err) {
      if (!mountedRef.current) return;

      setError(
        err instanceof Error
          ? err.message
          : translateRef.current("The quiz could not be generated. Please try again.")
      );
    } finally {
      generatingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => void generateQuiz(), 0);

    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
    };
  }, [generateQuiz]);

  const question = questions[currentQuestion];

  const progress = questions.length
    ? (attempted / questions.length) * 100
    : 0;

  function checkAnswer() {
    if (!selectedAnswer || !question || showResult) return;

    setShowResult(true);
    setAttempted((previous) => previous + 1);

    if (selectedAnswer === question.answer) {
      setScore((previous) => previous + 1);
    }
  }

  function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer("");
      setShowResult(false);
    } else {
      setFinished(true);
    }
  }

  return (
    <>
      <Navbar />

      <main className="practice-page">
        <div className="practice-container">

          <section className="practice-hero">
            <div className="practice-hero-content">
                <span className="practice-eyebrow">
                <Brain size={15} /> {t("AI POWERED PRACTICE")}
              </span>

              <h1>
                {t("Practice Makes")}
                <span> {t("Perfect!")}</span>
              </h1>

              <p>
                {t("Improve your Kannada with questions generated especially for your learning journey.")}
              </p>
            </div>

            <div className="practice-hero-icon">
              <Brain size={65} />
              <span>ಕನ್ನಡ</span>
            </div>
          </section>

          <section className="practice-section">
            <div className="practice-section-heading">
              <div>
                <span className="practice-label">
                  {t("TEST YOUR KNOWLEDGE")}
                </span>

                <h2>{t("Kannada Quiz")}</h2>

                <p>
                  {t("20 AI-generated questions. One step closer to fluency.")}
                </p>
              </div>
            </div>

            <div className="quiz-card">

              {loading ? (
                <div className="quiz-finished">
                  <div className="finished-icon">
                    <LoaderCircle
                      size={42}
                      className="quiz-spinner"
                    />
                  </div>

                  <h3>{t("Creating your quiz...")}</h3>

                  <p>{loadingMessage}</p>

                  <p>
                    {t("Please keep this page open. Your quiz will appear automatically when it's ready.")}
                  </p>

                  {retryCount > 0 && (
                    <span className="practice-label">
                      {t("AUTOMATIC RETRY {retry}/{max}", { retry: retryCount, max: MAX_RETRIES })}
                    </span>
                  )}
                </div>
              ) : error ? (
                <div className="quiz-finished">
                  <div className="finished-icon">
                    <XCircle size={42} />
                  </div>

                  <h3>{t("Quiz temporarily unavailable")}</h3>

                  <p>{error}</p>

                  <button
                    className="quiz-submit"
                    onClick={generateQuiz}
                  >
                    <RotateCcw size={17} />
                    {t("Try Again")}
                  </button>
                </div>
              ) : finished ? (
                <div className="quiz-finished">
                  <div className="finished-icon">
                    <Trophy size={42} />
                  </div>

                  <span className="practice-label">
                    {t("QUIZ COMPLETED")}
                  </span>

                  <h3>{t("Great work!")}</h3>

                  <p>
                    {t("You attempted {attempted} questions and got {score} correct.", { attempted, score })}
                  </p>

                  <div className="finished-score">
                    {Math.round((score / questions.length) * 100)}%
                  </div>

                  <button
                    className="quiz-submit"
                    onClick={generateQuiz}
                  >
                    <RotateCcw size={17} />
                    {t("Generate New Quiz")}
                  </button>
                </div>
              ) : question ? (
                <>
                  <div className="quiz-top">
                    <span>
                      {t("ATTEMPTED: {attempted} / {total}", { attempted, total: questions.length })}
                    </span>

                    <span>{Math.round(progress)}%</span>
                  </div>

                  <div className="quiz-progress">
                    <div
                      className="quiz-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="practice-label">
                    {t("QUESTION {current} OF {total}", { current: currentQuestion + 1, total: questions.length })}
                  </p>

                  <h3 className="quiz-question">
                    {question.question}
                  </h3>

                  <div className="quiz-options">
                    {question.options.map((option, index) => {
                      const isCorrect =
                        showResult && option === question.answer;

                      const isWrong =
                        showResult &&
                        option === selectedAnswer &&
                        option !== question.answer;

                      return (
                        <button
                          key={`${index}-${option}`}
                          type="button"
                          className={`quiz-option ${
                            selectedAnswer === option ? "selected" : ""
                          } ${isCorrect ? "correct" : ""} ${
                            isWrong ? "wrong" : ""
                          }`}
                          onClick={() => {
                            if (!showResult) {
                              setSelectedAnswer(option);
                            }
                          }}
                          disabled={showResult}
                        >
                          <span>{option}</span>

                          {isCorrect && <CheckCircle2 size={19} />}
                          {isWrong && <XCircle size={19} />}
                        </button>
                      );
                    })}
                  </div>

                  {showResult && (
                    <div className="quiz-explanation">
                      <strong>
                        {selectedAnswer === question.answer
                          ? t("Excellent! Correct answer.")
                          : t("Not quite! Keep learning.")}
                      </strong>

                      <p>{question.explanation}</p>
                    </div>
                  )}

                  {!showResult ? (
                    <button
                      className="quiz-submit"
                      onClick={checkAnswer}
                      disabled={!selectedAnswer}
                    >
                      {t("Check Answer")}
                    </button>
                  ) : (
                    <button
                      className="quiz-submit"
                      onClick={nextQuestion}
                    >
                      {currentQuestion === questions.length - 1
                        ? t("See My Results")
                        : t("Next Question")}
                    </button>
                  )}
                </>
              ) : null}

            </div>
          </section>
        </div>
      </main>
    </>
  );
}
