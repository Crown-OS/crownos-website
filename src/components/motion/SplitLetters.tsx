import { type CSSProperties, Fragment, type JSX, type ReactNode } from "react";

type StaggerOrigin = "start" | "center";

type SplitLettersProps = {
  lines: readonly string[];
  as?: keyof Pick<JSX.IntrinsicElements, "h1" | "h2" | "p">;
  id?: string;
  className?: string;
  delay?: number;
  staggerFrom?: StaggerOrigin;
  renderLetter?: (letter: string) => ReactNode;
};

function splitIntoIndexedLetters(lines: readonly string[]) {
  let index = 0;
  return lines.map((line) =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => [...word].map((letter) => ({ letter, index: index++ }))),
  );
}

function staggerStyle(
  index: number,
  letterCount: number,
  origin: StaggerOrigin,
): CSSProperties {
  if (origin === "start") return { "--i": index } as CSSProperties;
  const offset = index - (letterCount - 1) / 2;
  return {
    "--i": Math.floor(Math.abs(offset)),
    "--side": Math.sign(offset),
  } as CSSProperties;
}

export function SplitLetters({
  lines,
  as: Tag = "h1",
  id,
  className,
  delay = 0,
  staggerFrom = "start",
  renderLetter = (letter) => letter,
}: SplitLettersProps) {
  const indexedLines = splitIntoIndexedLetters(lines);
  const letterCount = indexedLines.flat(2).length;
  return (
    <Tag
      id={id}
      data-reveal="letters"
      aria-label={lines.join(" ")}
      className={className}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {indexedLines.map((words, lineIndex) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lines are static and positional
        <span key={lineIndex} aria-hidden className="block">
          {words.map((letters, wordIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: words are static and positional
            <Fragment key={wordIndex}>
              {wordIndex > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {letters.map(({ letter, index }) => (
                  <span key={index} className="split-letter">
                    <span style={staggerStyle(index, letterCount, staggerFrom)}>
                      {renderLetter(letter)}
                    </span>
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
