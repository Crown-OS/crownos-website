import { CopyButton } from "./CopyButton";

export function CommandLine({
  command,
  prompt = "$",
}: {
  command: string;
  prompt?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-ink py-1.5 pr-1.5 pl-4">
      <span aria-hidden="true" className="font-mono text-sweep-sky select-none">
        {prompt}
      </span>
      <code className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[0.8125rem] leading-6 whitespace-nowrap text-white [scrollbar-width:none]">
        {command}
      </code>
      <CopyButton text={command} label="Copy command" />
    </div>
  );
}
