import { DiscIcon } from "@/components/icons/DiscIcon";
import { DiscordIcon } from "@/components/icons/DiscordIcon";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { downloadClick } from "@/data/analytics";
import { discordInviteUrl } from "@/data/community";
import { downloadCopy, downloadLabels } from "@/data/download-copy";
import { INSTALL_METHODS } from "@/data/download-guides";
import type { DownloadOption } from "@/data/download-options";
import type { PlatformRelease } from "@/util/platform-release";

function DevelopmentLinks() {
  const { discord, roadmap } = downloadCopy.developmentLinks;
  return (
    <div className="flex flex-wrap gap-3">
      <ArrowButton
        href={discordInviteUrl}
        target="_blank"
        rel="noreferrer"
        variant="dark"
        arrow="outward"
        icon={<DiscordIcon className="size-5" />}
      >
        {discord}
      </ArrowButton>
      <ArrowButton href="/#roadmap" variant="dark" arrow="right">
        {roadmap}
      </ArrowButton>
    </div>
  );
}

export function DownloadActions({
  option,
  release,
}: {
  option: DownloadOption;
  release: PlatformRelease;
}) {
  const { assistant, image } = release;
  const available = INSTALL_METHODS.filter((method) => release[method]);
  if (available.length === 0) return <DevelopmentLinks />;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:w-fit">
        {available.map((method, index) => {
          const download = release[method];
          if (!download) return null;
          const isPrimary = index === 0;
          return (
            <ArrowButton
              key={method}
              href={download.url}
              {...downloadClick(method, {
                placement: "download-page",
                platform: option.id,
                mirror: download.mirrors[0].name,
              })}
              variant={isPrimary ? "primary" : "dark"}
              hasBeam={isPrimary}
              icon={
                method === "image" ? <DiscIcon className="size-5" /> : undefined
              }
              className="w-full justify-between"
            >
              {downloadLabels[method].action}
            </ArrowButton>
          );
        })}
      </div>
      {!(assistant && image) && (
        <p className="max-w-[34em] text-[0.875rem] leading-6 tracking-[-0.011em] text-white/55">
          {!image
            ? downloadCopy.imageMissing
            : option.platform === "apple-silicon"
              ? downloadCopy.appleAssistantMissing
              : downloadCopy.assistantMissing}
        </p>
      )}
    </div>
  );
}
