// Holiday banner configuration.
// Everything the banner shows (copy, durations, CTA, active dates) lives here
// so the promo can be updated or switched off without touching the component.

export const festiveConfig = {
  enabled: true,

  // Local-time window. Spans the year boundary (Dec 15 -> Jan 10 inclusive).
  activeWindow: {
    startMonth: 11, // December (0-based)
    startDay: 15,
    endMonth: 0, // January
    endDay: 10,
  },

  storageKey: "vciq-festive-banner-collapsed",

  // One value per scene (in milliseconds). Total = ~30.5s loop.
  sceneDurations: [6500, 9000, 8500, 6500],

  cta: {
    label: "Book a Strategy Call",
    href: "/contact",
  },

  scenes: [
    {
      id: "greeting",
      name: "Season's Greetings",
      eyebrow: "Season's Greetings",
      titleLines: ["Merry Christmas &", "Happy New Year"],
      subtitle:
        "From all of us at vConnect IQ — thank you for trusting us with your growth this year. Here's to a brighter, bolder year ahead.",
    },
    {
      id: "offer",
      name: "New Year, New Pipeline",
      eyebrow: "New Year, New Pipeline",
      titleLines: ["Start {year} with a pipeline", "that's already moving."],
      subtitle:
        "Seven years. 500+ IT companies. A 3x average lift in pipeline. Let's make your next year your strongest one yet.",
      stats: [
        { value: "7+", label: "Years in IT GTM" },
        { value: "500+", label: "IT Companies Served" },
        { value: "3x", label: "Avg Pipeline Growth" },
      ],
    },
    {
      id: "services",
      name: "What we do",
      eyebrow: "What we do",
      titleLines: ["Your extended B2B", "sales team"],
      services: [
        {
          key: "mapping",
          title: "Enterprise Account Mapping",
          desc: "We map the entire buying committee inside your target accounts.",
        },
        {
          key: "outreach",
          title: "Precision Outreach",
          desc: "Human-written email, LinkedIn and calling sequences.",
        },
        {
          key: "intel",
          title: "Sales Intelligence",
          desc: "Market, competitor and intent data that tells you when to act.",
        },
        {
          key: "revenue",
          title: "Revenue Acceleration",
          desc: "BANT-qualified meetings that move straight into pipeline.",
        },
      ],
    },
    {
      id: "cta",
      name: "Let's talk",
      eyebrow: "Let's talk",
      titleLines: ["Make {year} your strongest", "year for sales growth."],
      subtitle:
        "Book a free 30-minute strategy call. We'll map your market, your message and your next 90 days.",
    },
  ],
};

export function isFestiveSeasonActive(now = new Date()) {
  if (!festiveConfig.enabled) return false;
  if (!Number.isFinite(now.getTime())) return false;

  const { startMonth, startDay, endMonth, endDay } = festiveConfig.activeWindow;
  const month = now.getMonth();
  const day = now.getDate();

  if (startMonth > endMonth) {
    // Window crosses New Year (e.g. Dec 15 -> Jan 10).
    const afterStart =
      month === startMonth ? day >= startDay : month > startMonth;
    const beforeEnd = month === endMonth ? day <= endDay : month < endMonth;
    return afterStart || beforeEnd;
  }

  const afterStart =
    month > startMonth || (month === startMonth && day >= startDay);
  const beforeEnd =
    month < endMonth || (month === endMonth && day <= endDay);
  return afterStart && beforeEnd;
}

// "New year" for the greeting: in December it points to next year,
// in January it stays on the current year.
export function getNewYear(now = new Date()) {
  return now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
}
