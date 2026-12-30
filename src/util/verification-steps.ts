import { signingKey } from "@/data/download";
import { downloadLabels } from "@/data/download-copy";
import type { GuideStep, InstallMethod } from "@/data/download-guides";
import type { HostId } from "@/data/platforms";
import type { PlatformRelease, ReleaseDownload } from "./platform-release";

type ChecksumTool = { prompt: string; command: (fileName: string) => string };

const checksumTools: Record<HostId, ChecksumTool> = {
  windows: {
    prompt: ">",
    command: (fileName) => `Get-FileHash ${fileName} -Algorithm SHA256`,
  },
  linux: { prompt: "$", command: (fileName) => `sha256sum ${fileName}` },
  macos: { prompt: "$", command: (fileName) => `shasum -a 256 ${fileName}` },
};

const checksumStep = (
  method: InstallMethod,
  { fileName, sha256, signature, isGpgSigned }: ReleaseDownload,
  host: HostId,
): GuideStep => {
  const { prompt, command } = checksumTools[host];
  return {
    title: downloadLabels[method].checkTitle,
    body: "Hash the file and compare the result with the checksum below. If they differ, delete the file and download it again.",
    prompt,
    command: command(fileName),
    ...(sha256 && { checksum: sha256 }),
    ...(!isGpgSigned && {
      links: [{ label: "Download the signature", href: signature }],
    }),
  };
};

const gpgSteps = ({
  fileName,
  signature,
}: ReleaseDownload): readonly GuideStep[] => [
  {
    title: "Import the release key",
    body: "With GnuPG installed, you can also check who made the image. Fetch the key that signs every CrownOS ISO.",
    command: `gpg --recv-keys ${signingKey.fingerprint}`,
  },
  {
    title: "Check the signature",
    body: "Save the signature next to the image and verify it. gpg reports a good signature from the CrownOS key.",
    command: `gpg --verify ${fileName}.sig ${fileName}`,
    links: [{ label: "Download the signature", href: signature }],
  },
];

export function verificationSteps(
  { assistant, image }: PlatformRelease,
  host: HostId,
): readonly GuideStep[] {
  return [
    ...(assistant ? [checksumStep("assistant", assistant, host)] : []),
    ...(image ? [checksumStep("image", image, host)] : []),
    ...(image?.isGpgSigned ? gpgSteps(image) : []),
  ];
}
