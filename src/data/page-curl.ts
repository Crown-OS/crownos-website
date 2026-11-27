import { knowledgePath } from "./knowledge";

export const pageCurlCopy = {
  toAgents: {
    href: knowledgePath,
    action: "For agents",
    label: "Peel the page to open the edition of this site for AI agents",
  },
  toHumans: {
    href: "/",
    action: "For humans",
    label: "Peel the page to return to the CrownOS landing page",
  },
} as const;
