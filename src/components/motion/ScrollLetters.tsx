"use client";

import { Fragment, useEffect, useRef } from "react";

const ANIMATION_MILLISECONDS = 1000;
const REVEAL_START_VIEWPORTS = 0.06;
const REVEAL_SWEEP_VIEWPORTS = 0.18;
const REVEAL_LENGTH_VIEWPORTS = 0.08;
const MAX_REVEAL_VIEWPORTS_PER_SECOND = 0.5;

type RevealLetter = { animation: Animation; revealStart: number };

function measureRevealLetters(paragraph: HTMLElement): RevealLetter[] {
  const viewportHeight = window.innerHeight;
  const measured = [
    ...paragraph.querySelectorAll<HTMLElement>("[data-letter]"),
  ].flatMap((element) => {
    const animation = element.getAnimations()[0];
    if (!animation) return [];
    const rect = element.getBoundingClientRect();
    return { animation, top: rect.top + window.scrollY, left: rect.left };
  });
  const lines = Map.groupBy(measured, (letter) => Math.round(letter.top));
  return [...lines.values()].flatMap((line) => {
    const lineStart = line[0].left;
    const lineSpan = Math.max(line[line.length - 1].left - lineStart, 1);
    return line.map(({ animation, top, left }) => ({
      animation,
      revealStart:
        top -
        viewportHeight +
        viewportHeight *
          (REVEAL_START_VIEWPORTS +
            REVEAL_SWEEP_VIEWPORTS * ((left - lineStart) / lineSpan)),
    }));
  });
}

function renderReveal(letters: RevealLetter[], revealScroll: number) {
  const revealLength = window.innerHeight * REVEAL_LENGTH_VIEWPORTS;
  for (const { animation, revealStart } of letters) {
    const progress = Math.min(
      Math.max((revealScroll - revealStart) / revealLength, 0),
      1,
    );
    animation.currentTime = progress * ANIMATION_MILLISECONDS;
  }
}

export function ScrollLetters({
  lines,
  className = "",
}: {
  lines: readonly string[];
  className?: string;
}) {
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    let letters: RevealLetter[] = [];
    let firstRevealScroll = 0;
    let lastRevealScroll = 0;
    let revealScroll: number | null = null;
    let frame = 0;
    let previousTime = 0;

    const clampToRevealRange = (scroll: number) =>
      Math.min(Math.max(scroll, firstRevealScroll), lastRevealScroll);

    const tick = (time: number) => {
      const elapsedSeconds = Math.max((time - previousTime) / 1000, 0);
      previousTime = time;
      const targetScroll = clampToRevealRange(window.scrollY);
      const currentScroll = revealScroll ?? targetScroll;
      const maxStep =
        window.innerHeight * MAX_REVEAL_VIEWPORTS_PER_SECOND * elapsedSeconds;
      revealScroll =
        currentScroll +
        Math.min(Math.max(targetScroll - currentScroll, -maxStep), maxStep);
      renderReveal(letters, revealScroll);
      frame = revealScroll === targetScroll ? 0 : requestAnimationFrame(tick);
    };

    const startFollowing = () => {
      if (frame || letters.length === 0) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const remeasure = () => {
      letters = measureRevealLetters(paragraph);
      if (letters.length === 0) return;
      const starts = letters.map((letter) => letter.revealStart);
      firstRevealScroll = Math.min(...starts);
      lastRevealScroll =
        Math.max(...starts) + window.innerHeight * REVEAL_LENGTH_VIEWPORTS;
      revealScroll = clampToRevealRange(revealScroll ?? window.scrollY);
      renderReveal(letters, revealScroll);
      startFollowing();
    };

    const observer = new ResizeObserver(remeasure);
    observer.observe(paragraph);
    observer.observe(document.body);
    window.addEventListener("scroll", startFollowing, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", startFollowing);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <p ref={paragraphRef} className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((line) => (
          <span key={line} className="block">
            {line.split(" ").map((word, wordIndex) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: words are static and positional
              <Fragment key={wordIndex}>
                {wordIndex > 0 && " "}
                <span className="whitespace-nowrap">
                  {[...word].map((letter, letterIndex) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: letters are static and positional
                      key={letterIndex}
                      data-letter
                      className="scroll-letter"
                    >
                      {letter}
                    </span>
                  ))}
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </span>
    </p>
  );
}
