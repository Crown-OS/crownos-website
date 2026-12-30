import { benchmarkMetrics, formatAmount } from "./benchmarks";
import { codingAgents } from "./coding-agents";
import { crownLinkFeatures } from "./crownlink";
import { hero } from "./hero";
import { site } from "./site";

export type Question = { question: string; answer: string };

const [memory] = benchmarkMetrics;
const listOf = (names: readonly string[]) =>
  `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export const frequentlyAskedQuestions: readonly Question[] = [
  { question: `What is ${site.name}?`, answer: site.description },
  {
    question: `Is ${site.name} free and open source?`,
    answer: `Yes. ${site.name} is free and licensed under the GNU GPL v3. The source code is on GitHub at ${site.repository}.`,
  },
  {
    question: `What is ${site.name} based on?`,
    answer: `${site.name} is a rolling release built on Arch Linux. It keeps pacman and the usual Arch tooling, and adds its own Rust Wayland compositor, Crownpositor, and its own GPU accelerated UI toolkit, CrownUI.`,
  },
  {
    question: `How much memory does ${site.name} use?`,
    answer: `${site.name} uses about ${formatAmount(memory.crownos, memory.unit)} of memory at idle after login. ${memory.note}`,
  },
  {
    question: `Is ${site.name} stable?`,
    answer: `Not yet. ${site.name} is in ${hero.badge.toLowerCase()}, so expect rough edges. A public beta and 1.0 are planned for 2027.`,
  },
  {
    question: `Can ${site.name} run Windows and Android apps?`,
    answer: `Yes. ${site.name} runs native Linux apps and installs Windows .exe and Android .apk files out of the box. They open in their own windows and sit in the dock like any other app.`,
  },
  {
    question: `Which AI agents work with ${site.name}?`,
    answer: `${site.name} ships Crown Agent, a built in agent that runs locally and works with your apps, files and settings. You can also customize the whole system with ${listOf(codingAgents.map(({ name }) => name))}, because desktop settings are plain RON files under ~/.config/crownos.`,
  },
  {
    question: "What is CrownLink?",
    answer: `CrownLink connects ${site.name} to your phone and tablet over Wi-Fi and Bluetooth. Pair once to get ${listOf(crownLinkFeatures.map(({ title }) => title))}.`,
  },
  {
    question: `How do I install ${site.name}?`,
    answer: `Choose your computer at ${site.downloadPage} and follow its install guide. On a 64-bit Intel or AMD PC, download the latest ISO, write it to a USB drive and boot from it. Installation takes under five minutes.`,
  },
];
