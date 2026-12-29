export const SAMPLE_PROMPTS = [
  {
    label: 'Bakery Website (Vague)',
    text: `Hey! We run a small bakery called Sunrise Bakes and need a modern website ASAP. Customers should be able to see our cakes, pastries, and seasonal specials, and ideally place custom cake orders online. Needs to look clean and work well on phones. Maybe include our Instagram feed too? Let's keep it simple and not too expensive. Can we launch before next month's holiday rush?`,
  },
  {
    label: 'SaaS Dashboard (Email)',
    text: `Subject: Redesign + Analytics Portal\n\nHi team,\n\nWe're looking to revamp our internal client reporting dashboard. Right now our account managers pull numbers from spreadsheets. We want a fast web app where clients can log in, view monthly KPIs, and download PDF reports. Needs to feel premium like Linear/Stripe. We already have a REST API for the data (will share docs later). Budget is flexible depending on timeline. Would love a first version to demo to investors soon.\n\nThanks,\nMaya`,
  },
  {
    label: 'Mobile App (Chat)',
    text: `Client: Hi can u build a fitness coaching app for my personal training business?\nClient: Clients should see workouts, track progress, and message me\nClient: Oh and payments for monthly plans\nClient: Android and iPhone obviously\nClient: How fast can you finish? Need something live soon so I can start onboarding my 20 existing clients`,
  },
];

export default function SamplePrompts({ onSelect, disabled }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-slate-400">Try a sample:</span>
      {SAMPLE_PROMPTS.map((sample) => (
        <button
          key={sample.label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(sample.text)}
          className="rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sample.label}
        </button>
      ))}
    </div>
  );
}
