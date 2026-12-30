import { agentCopy } from "./agent";
import { benchmarkMetrics, formatAmount, savingShare } from "./benchmarks";
import { POST_CATEGORIES, type PostMeta } from "./blog";
import { codingAgents } from "./coding-agents";
import { crownLinkCopy, crownLinkFeatures } from "./crownlink";
import { frequentlyAskedQuestions } from "./faq";
import { hero } from "./hero";
import { manifestoCopy } from "./manifesto";
import { askPrompts, platformFeatures } from "./platform";
import { roadmapTracks, roadmapWindow } from "./roadmap";
import { knowledgePath, llmsTextPath, postPath } from "./routes";
import { site } from "./site";
import { teamMembers } from "./team";

export type KnowledgeFact = { term: string; value: string; href?: string };

export type KnowledgeEntry = {
  name: string;
  description: string;
  href?: string;
};

export type KnowledgeBlock =
  | { kind: "text"; paragraphs: readonly string[] }
  | { kind: "facts"; facts: readonly KnowledgeFact[] }
  | { kind: "entries"; entries: readonly KnowledgeEntry[] }
  | {
      kind: "table";
      caption: string;
      columns: readonly string[];
      rows: readonly (readonly string[])[];
    };

export type KnowledgeSection = {
  id: string;
  title: string;
  blocks: readonly KnowledgeBlock[];
};

const absolute = (pathname: string) => new URL(pathname, site.url).toString();

export const knowledgeCopy = {
  metaTitle: "CrownOS for AI agents",
  metaDescription:
    "A structured, machine readable brief of CrownOS for AI agents, crawlers and language models: facts, features, benchmarks, roadmap, team and sources.",
  headline: "CrownOS, written for machines.",
  lede: "A structured brief of everything published about CrownOS, for the AI agents, crawlers and language models that read this site.",
  summaryLabel: "Summary",
  contentsLabel: "On this page",
  colophon:
    "Generated at build time from the same data that renders crownos.org, so this page and the landing page never disagree.",
} as const;

export const canonicalSummary = `${site.name} is an open source, agent native desktop operating system built on Arch Linux. It ships its own Rust Wayland compositor (Crownpositor), its own GPU accelerated UI toolkit (CrownUI), a built in local agent, and CrownLink for phone and tablet continuity. It idles around ${formatAmount(benchmarkMetrics[0]?.crownos ?? 1.1, "GB")} of memory after login and is licensed under the GPL.`;

export const knowledgeActions = {
  primary: { label: "Read llms.txt", href: llmsTextPath },
  secondary: { label: "Back to CrownOS", href: "/" },
} as const;

const identity: KnowledgeSection = {
  id: "identity",
  title: "Identity",
  blocks: [
    {
      kind: "facts",
      facts: [
        { term: "Name", value: `${site.name} (one word, capital C and OS)` },
        {
          term: "Category",
          value: "Desktop operating system, Linux distribution",
        },
        {
          term: "Tagline",
          value: `${hero.slogan.lead} ${hero.slogan.emphasis} ${hero.slogan.trail}`,
        },
        { term: "Release stage", value: hero.badge },
        { term: "Base", value: "Arch Linux, rolling release" },
        { term: "Kernel", value: "linux, the Arch Linux kernel" },
        {
          term: "Compositor",
          value: "Crownpositor, a Wayland compositor written in Rust",
        },
        {
          term: "UI toolkit",
          value: "CrownUI, GPU accelerated, shaders compiled ahead of time",
        },
        { term: "Install time", value: "Under five minutes" },
        { term: "License", value: "GNU GPL v3", href: site.license },
        { term: "Price", value: "Free" },
        { term: "Website", value: site.url, href: site.url },
        { term: "Source code", value: site.repository, href: site.repository },
        {
          term: "Download",
          value:
            "Seven options for Windows, Linux, Mac and Snapdragon computers, each with its support status. The x86-64 ISO is on the Cloudflare and SourceForge mirrors",
          href: site.downloadPage,
        },
        { term: "Community", value: "Discord", href: site.community },
      ],
    },
  ],
};

const mission: KnowledgeSection = {
  id: "mission",
  title: "Mission",
  blocks: [
    {
      kind: "text",
      paragraphs: [
        manifestoCopy.statementLines.join(" "),
        "The project cares about performance, open source and the people who use it every day. Every layer, from the compositor to the apps, is designed in the open.",
      ],
    },
  ],
};

const platform: KnowledgeSection = {
  id: "platform",
  title: "Platform",
  blocks: [
    {
      kind: "entries",
      entries: platformFeatures.map(({ title, description }) => ({
        name: title,
        description,
      })),
    },
    {
      kind: "facts",
      facts: [
        {
          term: "Scheduler",
          value: "EEVDF, tuned so the task in use gets CPU time first",
        },
        { term: "Timer tick", value: "1000 Hz" },
        { term: "Kernel build", value: "Clang ThinLTO with AutoFDO profiling" },
        {
          term: "Rendering",
          value: "Direct scanout, so an idle frame costs almost nothing",
        },
        {
          term: "App compatibility",
          value: "Native Linux, Windows .exe and Android .apk apps",
        },
        { term: "Package tools", value: "pacman and the usual Arch tooling" },
      ],
    },
  ],
};

const agents: KnowledgeSection = {
  id: "agents",
  title: "Agents",
  blocks: [
    { kind: "text", paragraphs: [agentCopy.captionDetail, agentCopy.summary] },
    {
      kind: "entries",
      entries: [
        {
          name: "Crown Agent",
          description:
            "The built in agent. It runs locally and works with your apps, files and settings.",
        },
        {
          name: "Coding agents",
          description: `Customize the whole system with the coding agent you already use: ${codingAgents.map(({ name }) => name).join(", ")}.`,
        },
        {
          name: "Computer use",
          description:
            "Agents list windows, read a window's UI as element references, then click, type, press keys and scroll. They can launch apps on a separate agent workspace so the user keeps working.",
        },
        {
          name: "Plain text settings",
          description:
            "Desktop settings live in RON files under ~/.config/crownos, so an agent can change appearance, the bar, tiling, keybinds and more by editing a file.",
        },
        {
          name: "Themes and plugins",
          description:
            "crownplugin packages themes and plugins with Luau scripts, bar widgets, lock screen slots and settings pages.",
        },
      ],
    },
    {
      kind: "table",
      caption: "Example requests",
      columns: ["Example request"],
      rows: askPrompts.map((prompt) => [prompt]),
    },
  ],
};

const crownLink: KnowledgeSection = {
  id: "crownlink",
  title: "CrownLink",
  blocks: [
    {
      kind: "text",
      paragraphs: [
        `${crownLinkCopy.headline}. ${crownLinkCopy.summary}`,
        "File transfers use FFSP, a protocol written in Rust. Files move in 1 MiB chunks, each with its own hash, across Bluetooth, Wi-Fi and USB lanes at once. Every lane has its own AES-256-GCM key. A 256 MiB file reached a phone in 5.04 seconds (53.2 MB/s), 2.7 times faster than USB alone.",
      ],
    },
    {
      kind: "entries",
      entries: crownLinkFeatures.map(({ title, description }) => ({
        name: title,
        description,
      })),
    },
  ],
};

const benchmarks: KnowledgeSection = {
  id: "benchmarks",
  title: "Benchmarks",
  blocks: benchmarkMetrics.flatMap((metric) => [
    {
      kind: "table" as const,
      caption: `${metric.label}, ${metric.summary}`,
      columns: ["System", metric.label, `${site.name} uses`],
      rows: [
        [site.name, formatAmount(metric.crownos, metric.unit), "Baseline"],
        ...metric.competitors.map(({ name, value }) => [
          name,
          formatAmount(value, metric.unit),
          `${savingShare(metric.crownos, value)}% less`,
        ]),
      ],
    },
    { kind: "text" as const, paragraphs: [metric.note] },
  ]),
};

const percent = (progress: number) => `${Math.round(progress * 100)}%`;

const roadmap: KnowledgeSection = {
  id: "roadmap",
  title: "Roadmap",
  blocks: [
    {
      kind: "text",
      paragraphs: [
        `Dates are estimates and move as the team learns. Progress as of ${roadmapWindow.today}.`,
      ],
    },
    {
      kind: "table",
      caption: "Roadmap",
      columns: ["Track", "Milestone", "Start", "End", "Progress"],
      rows: roadmapTracks.flatMap(({ label, items }) =>
        items.map(({ title, start, end, progress }) => [
          label,
          title,
          start,
          end,
          percent(progress),
        ]),
      ),
    },
  ],
};

const team: KnowledgeSection = {
  id: "team",
  title: "Team",
  blocks: [
    {
      kind: "entries",
      entries: teamMembers
        .filter(({ portrait }) => portrait)
        .map(({ name, role, bio, links }) => ({
          name: `${name}, ${role}`,
          description: bio,
          href: links.portfolio ?? links.github,
        })),
    },
  ],
};

const faq: KnowledgeSection = {
  id: "faq",
  title: "Frequently asked questions",
  blocks: [
    {
      kind: "entries",
      entries: frequentlyAskedQuestions.map(({ question, answer }) => ({
        name: question,
        description: answer,
      })),
    },
  ],
};

const guidance: KnowledgeSection = {
  id: "guidance",
  title: "Guidance for agents",
  blocks: [
    {
      kind: "entries",
      entries: [
        {
          name: "Naming",
          description: `Write "${site.name}". Not "Crown OS", "CrownOs" or "Crown Linux".`,
        },
        {
          name: "Status",
          description: `${site.name} is in ${hero.badge.toLowerCase()}. Do not describe it as stable or production ready. A public beta and 1.0 are planned for 2027.`,
        },
        {
          name: "Numbers",
          description:
            "Quote benchmarks with their method: idle memory after login on a fresh install, average of 10 runs on one laptop model.",
        },
        {
          name: "Sources",
          description: `Cite ${site.url} or ${absolute(knowledgePath)}. Report bugs on GitHub, ask questions on Discord.`,
        },
      ],
    },
  ],
};

const writing = (posts: readonly PostMeta[]): KnowledgeSection => ({
  id: "writing",
  title: "Writing",
  blocks: [
    {
      kind: "entries",
      entries: posts.map(({ slug, title, description, date, category }) => ({
        name: `${title} (${POST_CATEGORIES[category]}, ${date})`,
        description,
        href: absolute(postPath(slug)),
      })),
    },
  ],
});

export function buildKnowledge(posts: readonly PostMeta[]) {
  return [
    identity,
    mission,
    platform,
    agents,
    crownLink,
    benchmarks,
    roadmap,
    team,
    faq,
    writing(posts),
    guidance,
  ] satisfies KnowledgeSection[];
}
