import type { ReactNode } from "react";
import type { GuideStep } from "@/data/download-guides";
import { ChecksumLine } from "./ChecksumLine";
import { CommandLine } from "./CommandLine";
import { LinkList } from "./LinkList";
import { SectionHeader } from "./SectionHeader";

const stepNumber = (index: number) => String(index + 1).padStart(2, "0");

export function GuideSection({
  id,
  title,
  summary,
  note,
  steps,
  children,
}: {
  id: string;
  title: string;
  summary: string;
  note?: string;
  steps: readonly GuideStep[];
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="pt-28 md:pt-40">
      <SectionHeader id={id} title={title} summary={summary} note={note} />
      {children && (
        <div className="mt-10 flex justify-center px-gutter">{children}</div>
      )}
      <ol className="mx-auto mt-14 grid max-w-4xl grid-cols-[minmax(0,1fr)] px-gutter">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="scroll-reveal grid grid-cols-[minmax(0,1fr)] gap-4 border-white/8 border-t py-8 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-8 md:py-10"
          >
            <span className="font-mono text-[0.8125rem] tracking-normal text-sweep-sky">
              {stepNumber(index)}
            </span>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
              <h3 className="text-lg font-medium tracking-[-0.014em] text-white">
                {step.title}
              </h3>
              <p className="max-w-[36em] text-[0.9375rem] leading-[1.6] tracking-[-0.011em] text-white/55">
                {step.body}
              </p>
              {step.command && (
                <CommandLine command={step.command} prompt={step.prompt} />
              )}
              {step.checksum && <ChecksumLine sha256={step.checksum} />}
              {step.links && <LinkList links={step.links} />}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
