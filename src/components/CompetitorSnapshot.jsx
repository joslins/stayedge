import { useState } from "react";
import { askClaude } from "../utils/claude";

export default function CompetitorSnapshot({ onFinding, myListing, setMyListing, comp1, setComp1, comp2, setComp2, comp3, setComp3, result, setResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    if (!myListing.trim() || !comp1.trim()) return;
    setLoading(true); setResult(""); setError("");
    try {
      const competitors = [comp1, comp2, comp3].filter(c => c.trim());
      const output = await askClaude(
        `You are an expert STR market analyst. You compare listings with surgical precision and identify competitive gaps. Plain text only — no asterisks or markdown.`,
        `Compare my listing against my competitors and tell me exactly where I'm losing bookings.

MY LISTING:
${myListing.slice(0, 3000)}

COMPETITOR 1:
${competitors[0]?.slice(0, 2000) || "Not provided"}

COMPETITOR 2:
${competitors[1]?.slice(0, 2000) || "Not provided"}

COMPETITOR 3:
${competitors[2]?.slice(0, 2000) || "Not provided"}

Structure your response as:

COMPETITIVE POSITION SUMMARY
How does my listing stack up overall? Be honest.

WHERE COMPETITORS ARE BEATING ME
Specific areas — title, photos, amenities, description, pricing language, reviews. Be direct.

WHERE I HAVE AN ADVANTAGE
What am I doing better that I should double down on?

AMENITY GAPS
What amenities do competitors offer that I don't mention?

TITLE & DESCRIPTION COMPARISON
Side by side assessment of appeal and SEO strength.

PRICING PERCEPTION
Based on how listings present value, who appears to justify a higher rate?

TOP 5 CHANGES TO CLOSE THE GAP
Ranked by impact. Specific and actionable.`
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
        <h1>Competitor Compare</h1>
        <p>Paste your listing and up to 3 competitors for a side-by-side analysis.</p>
      </div>

      <div className="info-box" style={{ marginBottom: "1.25rem" }}>
        Use the same copy-paste method: open each listing, press Command+A, Command+C, then paste below. You only need your listing + 1 competitor minimum.
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Your listing</div>
          <span className="tag orange">Required</span>
        </div>
        <div className="field">
          <label>Paste your listing text</label>
          <textarea placeholder="Your Airbnb or VRBO listing text..." value={myListing} onChange={e => setMyListing(e.target.value)} style={{ minHeight: "120px" }} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Competitor listings</div>
          <span className="tag green">1 required, 3 max</span>
        </div>

        {[["Competitor 1", comp1, setComp1, true], ["Competitor 2", comp2, setComp2, false], ["Competitor 3", comp3, setComp3, false]].map(([label, val, setter, required]) => (
          <div className="field" key={label}>
            <label>{label} {required ? "" : "(optional)"}</label>
            <textarea placeholder={`Paste ${label.toLowerCase()} listing text...`} value={val} onChange={e => setter(e.target.value)} style={{ minHeight: "100px" }} />
          </div>
        ))}

        {error && <div className="info-box" style={{ marginBottom: "1rem", color: "var(--red)" }}>{error}</div>}

        <button className="btn-primary" onClick={analyze} disabled={loading || !myListing.trim() || !comp1.trim()}>
          {loading ? "Comparing listings…" : "Compare listings"}
        </button>
      </div>

      {(result || loading) && (
        <div className="card">
          <div className="ai-label">Competitive Analysis</div>
          <div className={`ai-text ${loading ? "loading" : ""}`}>
            {loading ? "Reading all listings and building your competitive analysis…" : result}
          </div>
        </div>
      )}
    </div>
  );
}
