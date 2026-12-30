export const DEMO_CASE_TEXT = `Subject: New Website + Online Ordering for Brew & Crumb Studio

Hi team,

We're a specialty coffee roastery and artisanal bakery based in Bengaluru called Brew & Crumb Studio. Right now most of our orders come through Instagram DMs and WhatsApp, and it's getting impossible to keep track of them manually. We want to launch a fresh website before the peak festive/winter season.

Here's what we definitely need:
- Customers should be able to browse our menu by category (coffee beans, baked goods, gift hampers), choose sizes/grind options, and add items to a cart.
- Online payment and coupon/discount code support so we can run launch promos.
- A separate catering & corporate gifting inquiry form where companies can request bulk orders (minimum 25 boxes).
- An admin panel where our staff can add new seasonal items, update prices and stock availability, and manage incoming orders.
- Show our two café locations (Indiranagar and Koramangala) with opening hours and a Google Maps link.

A few things we haven't fully figured out yet:
- Maybe customers could also book tables online, or we could keep that for phase 2—not completely sure yet.
- We'd love the site to look aesthetic, warm, and premium—similar to a boutique magazine—feel super fast, and work seamlessly on mobile since most of our audience visits from Instagram.
- For delivery, we want local same-day delivery in Bengaluru, plus possibly pan-India shipping for roasted coffee beans, though we haven't decided how shipping charges should be calculated.
- Let's keep the budget reasonable and not go overboard.

We have some photos of our coffee and pastries already, though not the full product catalog. We'd like to get a first version up quickly so we can start testing with regular customers.

Can you send over a clear scope and quote?

Best,
Rohan Kulkarni
Founder, Brew & Crumb Studio`;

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
