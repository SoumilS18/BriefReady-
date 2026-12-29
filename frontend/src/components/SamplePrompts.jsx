export const SAMPLE_PROMPTS = [
  {
    label: 'Indian Clothing Store',
    text: `Hi, we're a Mumbai-based clothing brand called VastraHub and want to launch an online store before Diwali. Customers should browse products by category, select sizes, add to cart, and pay online with coupon code support. We also need an admin panel to add products, change prices, and manage orders. It should look modern, feel fast, and work well on mobile.`,
  },
  {
    label: 'Fitness Mobile App',
    text: `Hey can you build a fitness coaching mobile app for my clients? Users should be able to log in somehow, view workout plans, and maybe pay for monthly plans inside the app. Needs to work on Android and iPhone and launch soon. Keep it simple.`,
  },
  {
    label: 'SaaS Dashboard Email',
    text: `Subject: Redesign + Analytics Portal\n\nHi team,\n\nWe're looking to revamp our internal client reporting dashboard. Right now our account managers pull numbers from spreadsheets. We want a fast web app where clients can log in, view monthly KPIs, and download PDF reports. Needs to feel clean and modern. We already have a REST API for the data (will share docs later). Budget is flexible depending on timeline. Would love a first version to demo to investors soon.\n\nThanks,\nMaya`,
  },
];

export default function SamplePrompts({ onSelect, disabled }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-olive-muted">Try a sample:</span>
      {SAMPLE_PROMPTS.map((sample) => (
        <button
          key={sample.label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(sample.text)}
          className="rounded-full border border-olive-line/60 bg-olive-card px-3 py-1 text-xs font-medium text-cream/90 transition-colors hover:border-leaf hover:bg-olive-row hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sample.label}
        </button>
      ))}
    </div>
  );
}
