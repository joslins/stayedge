import { useState } from "react";
import { askClaude } from "../utils/claude";

const QUESTIONS = [
  { key: "occupancy", label: "What is your current average occupancy rate?", placeholder: "e.g. 68%" },
  { key: "peakMonths", label: "Which months are your busiest?", placeholder: "e.g. June, July, August" },
  { key: "slowMonths", label: "Which months are slowest or hardest to fill?", placeholder: "e.g. January, February" },
  { key: "avgStay", label: "What is your average length of stay?", placeholder: "e.g. 3.5 nights" },
  { key: "minStay", label: "What is your current minimum stay requirement?", placeholder: "e.g. 2 nights" },
  { key: "lastMinute", label: "Do you get many last-minute bookings (within 3 days)?", placeholder: "e.g. Yes, maybe 20% of bookings" },
  { key: "gapIssue", label: "Do you often have 1-2 night orphan gaps between bookings?", placeholder: "e.g. Yes, frequently on weekdays" },
  { key: "repeatGuests", label: "Do you get repeat guests or direct bookings?", placeholder: "e.g. Occasionally, 2-3 per year" },
  { key: "priceStrategy", label: "How do you currently set your pricing?", placeholder: "e.g. Manual, or use PriceLabs / smart pricing" },
  { key: "biggestProblem", label: "What is your single biggest booking challenge right now?", placeholder: "e.g. Can't fill weeknights in shoulder season" },
];

export default function BookingAnalyst({ hostawayData, onFinding, answers, setAnswers, result, setResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setAnswers(p => ({ ...p, [k]: v }));
  const filled = Object.keys(answers).filter(k => answers[k]?.trim()).length;

  async function analyze() {
    setLoading(true); setResult(""); setError("");
    try {
      const qaText = QUESTIONS.map(q => `${q.label}\n${answers[q.key] || "Not answered"}`).join("\n\n");
      const hostawayContext = hostawayData
        ? `\nActual Hostaway data: ${JSON.stringify({ occupancy: hostawayData.occupancy, avgRate: hostawayData.avgRate, monthlyRevenue: hostawayData.monthlyRevenue, location: hostawayData.location })}`
        : "\nNo Hostaway data connected — analysis based on answers provided.";

      const output = await askClaude(
        `You are a revenue management expert specializing in short-term rentals. You think like a data analyst but communicate like a trusted advisor. Be specific, direct, and prioritize ruthlessly. Plain text only — no asterisks or markdown symbols.`,
        `Analyze these booking patterns and give a strategic improvement plan.
${hostawayContext}

Host's answers:
${qaText}

Structure your response as:

BOOKING HEALTH ASSESSMENT
A honest paragraph about the overall state of their booking performance.

KEY PATTERNS IDENTIFIED
What the data tells you — what's working, what's not.

REVENUE LEAK #1 (biggest opportunity)
Specific diagnosis and fix.

REVENUE LEAK #2
Specific diagnosis and fix.

REVENUE LEAK #3
Specific diagnosis and fix.

PRICING STRATEGY RECOMMENDATION
Specific to their situation — what to change, what tools to use.

MINIMUM STAY OPTIMIZATION
Should they change it? When and how.

90-DAY ACTION PLAN
What to do in the next 30, 60, and 90 days to measurably improve occupancy.`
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
        <h1>Booking Analyst</h1>
        <p>Answer these questions and get a data-driven revenue strategy.</p>
      </div>

      {hostawayData && (
        <div className="info-box green" style={{ marginBottom: "1.25rem" }}>
          Hostaway connected — live data will enhance this analysis. Still answer the questions below for additional context.
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title">Booking patterns questionnaire</div>
          <div className="card-sub">{filled} / {QUESTIONS.length} answered</div>
        </div>

        {QUESTIONS.map(q => (
          <div className="field" key={q.key}>
            <label>{q.label}</label>
            <input
              placeholder={q.placeholder}
              value={answers[q.key] || ""}
              onChange={e => set(q.key, e.target.value)}
            />
          </div>
        ))}

        {error && <div className="info-box" style={{ marginBottom: "1rem", color: "var(--red)" }}>{error}</div>}

        <button className="btn-primary" onClick={analyze} disabled={loading || filled < 3}>
          {loading ? "Analyzing booking patterns…" : `Analyze my bookings ${filled < 3 ? `(answer ${3 - filled} more)` : ""}`}
        </button>
      </div>

      {(result || loading) && (
        <div className="card">
          <div className="ai-label">Booking Intelligence Report</div>
          <div className={`ai-text ${loading ? "loading" : ""}`}>
            {loading ? "Analyzing your booking patterns and identifying revenue opportunities…" : result}
          </div>
        </div>
      )}
    </div>
  );
}
