import type { GuideLink } from "@/data/download-guides";

export function LinkList({ links }: { links: readonly GuideLink[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {links.map(({ label, href }) => (
        <li key={label}>
          <a
            href={href}
            className="text-[0.9375rem] tracking-[-0.011em] text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-sweep-sky"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
