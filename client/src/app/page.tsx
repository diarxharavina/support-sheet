"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

type MockResult = {
  label: string;
  body: string;
};

const MOCK_RESULTS: MockResult[] = [
  {
    label: "Mock result 1",
    body: "Quick placeholder reply preview with a short bit of supporting context.",
  },
  {
    label: "Mock result 2",
    body: "This is a medium-length mock result that gives a little more room for the layout to breathe. It works well for testing how a reply preview feels when the content is longer than a single sentence but still fairly compact.",
  },
  {
    label: "Mock result 3",
    body: "This is the longest mock result in the set, meant to test how the interface behaves when a card carries substantially more text. You can use it to check vertical rhythm, hover behavior, copy interactions, and how comfortably the page scrolls once the stack of results extends below the fold. It should feel natural for the cards to continue downward instead of forcing the heading and search bar higher up the screen.",
  },
];

function LiquidGlassFilter() {
  return (
    <svg
      aria-hidden="true"
      className={styles.filterDefs}
      focusable="false"
      viewBox="0 0 0 0"
    >
      <filter id="frosted" primitiveUnits="objectBoundingBox">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.008 0.03"
          numOctaves="2"
          seed="17"
          result="noise"
        >
          <animate
            attributeName="baseFrequency"
            dur="14s"
            values="0.008 0.03;0.012 0.05;0.01 0.025;0.008 0.03"
            repeatCount="indefinite"
          />
        </feTurbulence>
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="blur" />
        <feDisplacementMap
          in="blur"
          in2="noise"
          scale="18"
          xChannelSelector="R"
          yChannelSelector="G"
        >
          <animate
            attributeName="scale"
            dur="10s"
            values="14;22;16;14"
            repeatCount="indefinite"
          />
        </feDisplacementMap>
      </filter>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.searchIcon}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M20 20L16.65 16.65"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.resultCopyIcon}
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        x="9"
        y="9"
        width="10"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [showCopyToast, setShowCopyToast] = useState(false);
  const copyToastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (copyToastTimeoutRef.current) {
        clearTimeout(copyToastTimeoutRef.current);
      }
    };
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextQuery = event.target.value;
    setQuery(nextQuery);

    if (!nextQuery.trim()) {
      setSubmittedQuery("");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    setSubmittedQuery(trimmedQuery);
  }

  function triggerCopyToast() {
    setShowCopyToast(true);

    if (copyToastTimeoutRef.current) {
      clearTimeout(copyToastTimeoutRef.current);
    }

    copyToastTimeoutRef.current = setTimeout(() => {
      setShowCopyToast(false);
      copyToastTimeoutRef.current = null;
    }, 1600);
  }

  async function handleCopyResult(label: string, body: string) {
    if (!submittedQuery) {
      return;
    }

    const textToCopy = `${label} for "${submittedQuery}"\n${body}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      triggerCopyToast();
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = textToCopy;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      triggerCopyToast();
    }
  }

  return (
    <div className={styles.page}>
      <LiquidGlassFilter />
      <div
        aria-live="polite"
        className={`${styles.copyToast} ${
          showCopyToast ? styles.copyToastVisible : ""
        }`}
      >
        Copied!
      </div>
      <main className={styles.main}>
        <section className={styles.hero}>
          <h2 className={styles.title}>What are you replying to?</h2>
          <div className={styles.searchMotion}>
            <form className={styles.searchGlass} onSubmit={handleSubmit}>
              <SearchIcon />
              <input
                aria-label="Search"
                className={styles.searchInput}
                value={query}
                onChange={handleChange}
                placeholder="Search the thread"
                type="search"
              />
            </form>
          </div>
          <div
            aria-hidden={!submittedQuery}
            className={`${styles.resultSlot} ${
              submittedQuery ? styles.resultSlotVisible : ""
            }`}
          >
            <div className={styles.resultSlotInner}>
              {MOCK_RESULTS.map((result) => (
                <button
                  key={result.label}
                  aria-label={`Copy ${result.label.toLowerCase()}`}
                  className={styles.resultCard}
                  disabled={!submittedQuery}
                  onClick={() => handleCopyResult(result.label, result.body)}
                  type="button"
                >
                  <span className={styles.resultCopyIconWrap}>
                    <CopyIcon />
                  </span>
                  <p className={styles.resultEyebrow}>
                    {result.label} for &quot;{submittedQuery}&quot;
                  </p>
                  <p className={styles.resultText}>{result.body}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
