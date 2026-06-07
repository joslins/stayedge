# StayEdge v2 — STR Intelligence Platform

An AI-powered analysis tool for short-term rental hosts. Paste your listing, answer questions about your bookings, and get a prioritized action plan to increase occupancy and revenue.

## Features

- **Listing Analyzer** — paste any Airbnb/VRBO listing text, get a scored critique with specific improvements
- **Competitor Compare** — paste up to 3 competitor listings for a side-by-side gap analysis  
- **Booking Analyst** — answer 10 questions about your booking patterns, get a revenue strategy
- **Hostaway Connect** — optional live data integration; all tools work without it
- **Action Plan** — synthesizes all analyses into a prioritized master to-do list

## Setup

```bash
npm install

# Create .env file with your Anthropic API key:
echo "VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here" > .env

npm run dev
```

Then open http://localhost:5173

## Hostaway Integration (optional)

If the host wants to connect live booking data:
1. Log into Hostaway → Settings → API & Integrations
2. Copy the Account ID and Client Secret
3. Enter them in the Hostaway Connect tab

The app connects directly to the Hostaway API — credentials are never stored and only used for the current browser session.

## Tech stack

- React 18 + Vite
- Anthropic Claude API (claude-sonnet-4-20250514)
- Hostaway REST API (optional)
- Vanilla CSS with custom properties

## Deploy to Vercel

```bash
npm install -g vercel
vercel
# Add VITE_ANTHROPIC_API_KEY in Vercel dashboard → Environment Variables
```

## Project structure

```
src/
  App.jsx                     # Root — tab routing, shared state
  index.css                   # Design system
  utils/
    claude.js                 # Anthropic API helper
  components/
    Sidebar.jsx               # Navigation
    ListingAnalyzer.jsx       # Paste & analyze listing
    BookingAnalyst.jsx        # Questionnaire + AI analysis
    HostawayConnect.jsx       # Optional live data connection
    CompetitorSnapshot.jsx    # Multi-listing comparison
    ActionPlan.jsx            # Synthesized priority plan
```

## License

MIT
