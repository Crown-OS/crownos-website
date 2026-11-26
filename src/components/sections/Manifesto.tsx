import { ScrollLetters } from "@/components/motion/ScrollLetters";
import { manifestoCopy } from "@/data/manifesto";

export function Manifesto() {
  return (
    <section
      id="why"
      aria-labelledby="why-title"
      className="py-24 font-inter md:py-40"
    >
      <h2 id="why-title" className="sr-only">
        {manifestoCopy.label}
      </h2>
      <ScrollLetters
        lines={manifestoCopy.statementLines}
        className="mx-auto w-[96%] text-[3.2rem] leading-[1.1] font-normal tracking-[-0.022em] text-center text-balance [font-optical-sizing:auto] text-white md:text-[5rem] lg:text-[min(5.6rem,4.3vw)]"
      />
    </section>
  );
}
