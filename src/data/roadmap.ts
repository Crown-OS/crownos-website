export type RoadmapItem = {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
  isSpotlight?: boolean;
};

export type RoadmapTrack = {
  id: string;
  label: string;
  items: readonly RoadmapItem[];
};

export type RoadmapWindow = {
  start: string;
  end: string;
  today: string;
};

export const roadmapCopy = {
  headline: "Roadmap",
  summary:
    "What we are building next, in the open. Dates are estimates and move as we learn.",
  todayLabel: "Today",
  progressLabel: "complete",
} as const;

export const roadmapWindow: RoadmapWindow = {
  start: "2026-08-01",
  end: "2027-08-01",
  today: "2026-11-23",
};

export const roadmapTracks: readonly RoadmapTrack[] = [
  {
    id: "foundation",
    label: "Foundation",
    items: [
      {
        id: "base-system",
        title: "Arch base and installer",
        start: "2026-08-03",
        end: "2026-10-30",
        progress: 1,
      },
      {
        id: "compositor",
        title: "Wayland compositor",
        start: "2026-09-07",
        end: "2027-01-08",
        progress: 0.7,
      },
      {
        id: "toolkit",
        title: "CrownUI toolkit",
        start: "2026-09-28",
        end: "2027-02-12",
        progress: 0.55,
      },
    ],
  },
  {
    id: "agents",
    label: "Agents",
    items: [
      {
        id: "agent-runtime",
        title: "Agent runtime and permissions",
        start: "2026-10-05",
        end: "2027-01-15",
        progress: 0.45,
        isSpotlight: true,
      },
      {
        id: "coding-agents",
        title: "Coding agent integrations",
        start: "2027-02-15",
        end: "2027-05-14",
        progress: 0,
      },
    ],
  },
  {
    id: "crownlink",
    label: "CrownLink",
    items: [
      {
        id: "sync",
        title: "Clipboard and notification sync",
        start: "2026-11-02",
        end: "2027-02-05",
        progress: 0.3,
      },
      {
        id: "sharing",
        title: "Quick file sharing and hotspot",
        start: "2027-01-11",
        end: "2027-04-09",
        progress: 0,
      },
      {
        id: "continuity",
        title: "Second screen and call bridge",
        start: "2027-03-01",
        end: "2027-06-04",
        progress: 0,
      },
    ],
  },
  {
    id: "release",
    label: "Release",
    items: [
      {
        id: "stable",
        title: "Public beta to CrownOS 1.0",
        start: "2027-04-19",
        end: "2027-07-23",
        progress: 0,
      },
    ],
  },
];
