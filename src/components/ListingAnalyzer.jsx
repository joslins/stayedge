import { useState } from "react";
import { askClaude } from "../utils/claude";

const STEPS = [
  "Open the Airbnb or VRBO listing in your browser",
  "Press Command+A to select all text on the page",
  "Press Command+C to copy it",
  "Paste it into the box below (Command+V)",
];

export default function ListingAnalyzer({ hostawayData, onFinding, text, setText, url, setUrl, result, setResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    if (!text.trim()) return;
    setLoading(true); setResult(""); setError("");
    try {
      const hostawayContext = hostawayData
        ? `\nHostaway data for this property: occupancy ${hostawayData.occupancy}%, avg rate $${hostawayData.avgRate}/night, monthly revenue ~$${hostawayData.monthlyRevenue}.`
        : "";

      const output = await askClaude(
        `You are an expert short-term rental listing consultant with deep knowledge of Airbnb and VRBO SEO, guest psychology, and conversion optimization. Be specific, critical, and actionable. Use plain text only — no asterisks, no markdown symbols, no bullet dashes. Use numbered lists and line breaks for readability.`,
        `Analyze this STR listing and give a detailed critique. ${hostawayContext}

Listing URL (if provided): ${url || "not provided"}

Listing content:
${text.slice(0, 6000)}

Structure your response as:

OVERALL SCORE: X/100

TITLE ANALYSIS
Score and specific feedback on the title. What works, what doesn't, suggest an improved version.

DESCRIPTION ANALYSIS
Score and feedback. Is it compelling? Does it speak to the right guest? What's missing?

AMENITIES & FEATURES
What's highlighted well, what's buried or missing entirely.

PHOTO STRATEGY
Based on any photo descriptions or counts mentioned, what's likely missing.

PRICING SIGNALS
Does the listing communicate value? Any red flags.

GUEST APPEAL
Who does this listing attract vs. who it should attract.

TOP 3 IMPROVEMENTS
The three highest-impact changes, in order of priority.`
      );
      setResult(output);
      onFinding(output);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Listing Analyzer</h1>
        <p>Paste your Airbnb or VRBO listing text for a detailed AI critique.</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">How to get your listing text</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "1.25rem" }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13px", color: "var(--ink-2)" }}>
              <span style={{ width: "20px", height: "20px", borderRadius: "50%", background: "var(--accent-light)", color: "var(--accent)", fontSize: "11px", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>{i + 1}</span>
              {s}
            </div>
          ))}
        </div>

        <div className="field">
          <label>Listing URL (optional, for reference)</label>
          <input placeholder="https://airbnb.com/rooms/..." value={url} onChange={e => setUrl(e.target.value)} />
        </div>

        <div className="field">
          <label>Paste listing text here</label>
          <textarea
            placeholder="Paste the full copied text from the listing page here..."
            value={text}
            onChange={e => setText(e.target.value)}
            style={{ minHeight: "200px" }}
          />
        </div>

        {hostawayData && (
          <div className="info-box green" style={{ marginBottom: "1rem" }}>
            Hostaway data will be included — occupancy {hostawayData.occupancy}%, avg rate ${hostawayData.avgRate}/night.
          </div>
        )}

        {error && <div className="info-box" style={{ marginBottom: "1rem", color: "var(--red)" }}>{error}</div>}

        <button className="btn-primary" onClick={analyze} disabled={loading || !text.trim()}>
          {loading ? "Analyzing listing…" : "Analyze this listing"}
        </button>
      </div>

      {(result || loading) && (
        <div className="card">
          <div className="ai-label">AI Analysis</div>
          <div className={`ai-text ${loading ? "loading" : ""}`}>
            {loading ? "Reading your listing and forming a detailed critique…" : result}
          </div>
        </div>
      )}
    </div>
  );
}
