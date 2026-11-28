"use client";

import { Fragment, useEffect, useRef } from "react";

function alignWordsToRows(paragraph: HTMLElement) {
  const words = [...paragraph.querySelectorAll<HTMLElement>("[data-text]")];
  const rows = Map.groupBy(words, (word) => word.offsetTop);
  for (const row of rows.values()) {
    const rowLeft = row[0].offsetLeft;
    const lastWord = row[row.length - 1];
    const rowWidth = lastWord.offsetLeft + lastWord.offsetWidth - rowLeft;
    for (const word of row) {
      word.style.setProperty("--row-x", `${word.offsetLeft - rowLeft}px`);
      word.style.setProperty("--row-width", `${rowWidth}px`);
    }
  }
}

export function ScrollSweep({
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
    const align = () => alignWordsToRows(paragraph);
    const observer = new ResizeObserver(align);
    observer.observe(paragraph);
    document.fonts.ready.then(align);
    return () => observer.disconnect();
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
                <span data-text={word} className="scroll-sweep">
                  {word}
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </span>
    </p>
  );
}
