import { CopyButton } from "./CopyButton";

export function ChecksumLine({ sha256 }: { sha256: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-ink py-1.5 pr-1.5 pl-4">
      <span className="shrink-0 font-mono text-[0.75rem] tracking-normal text-muted uppercase">
        SHA-256
      </span>
      <code className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] leading-6 text-white">
        {sha256}
      </code>
      <CopyButton text={sha256} label="Copy checksum" />
    </div>
  );
}
