import { useState } from "react";
import { askClaude } from "../utils/claude";

export default function ActionPlan({ findings, hostawayData, result, setResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasFinding = Object.values(findings).some(f => f && f.trim());
  const findingCount = Object.values(findings).filter(f => f && f.trim()).length;

  async function generate() {
    setLoading(true); setResult(""); setError("");
    try {
      const allFindings = Object.entries(findings)
        .filter(([, v]) => v && v.trim())
        .map(([k, v]) => `=== ${k.toUpperCase()} ANALYSIS ===\n${v}`)
        .join("\n\n");

      const hostawayContext = hostawayData
        ? `Live Hostaway data: ${hostawayData.occupancy}% occupancy, $${hostawayData.avgRate}/night avg, $${hostawayData.monthlyRevenue}/month revenue, ${hostawayData.totalReservations} reservations in past 12 months.`
        : "No Hostaway data connected.";

      const output = await askClaude(
        `You are a senior STR business consultant delivering a final strategic briefing. Synthesize all analysis into a clear, prioritized, no-fluff action plan. Plain text only.`,
        `Based on all the analysis below, create a comprehensive prioritized action plan.

${hostawayContext}

ANALYSES COMPLETED:
${allFindings}

Create a final action plan structured as:

EXECUTIVE SUMMARY
2-3 sentences: what is the biggest opportunity and what is holding this property back.

PRIORITY 1 — HIGHEST IMPACT (do this week)
What, why, how, expected outcome.

PRIORITY 2 (do this month)
What, why, how, expected outcome.

PRIORITY 3 (do this month)
What, why, how, expected outcome.

PRIORITY 4 (do next 90 days)
What, why, how, expected outcome.

PRIORITY 5 (do next 90 days)
What, why, how, expected outcome.

REVENUE OPPORTUNITY
Based on the data, what is the realistic monthly revenue increase if these changes are made?

ONE THING TO STOP DOING
The single most counterproductive thing this host is currently doing.`
      );
      setResult(output);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  function copyPlan() {
    navigator.clipboard.writeText(result);
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Action Plan</h1>
        <p>A synthesized, prioritized plan built from all your analyses.</p>
      </div>

      {!hasFinding ? (
        <div className="card">
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>No analyses yet</h3>
            <p>Complete at least one tool (Listing Analyzer, Booking Analyst, or Competitor Compare) and then come back here for your action plan.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Ready to synthesize</div>
              <span className="tag green">{findingCount} analysis {findingCount === 1 ? "source" : "sources"}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "1.25rem" }}>
              {[
                { key: "listing", label: "Listing Analysis", icon: "🔍" },
                { key: "booking", label: "Booking Analysis", icon: "📊" },
                { key: "competitor", label: "Competitor Analysis", icon: "⚖️" },
              ].map(item => (
                <div key={item.key} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
                  <span style={{ fontSize: "16px" }}>{item.icon}</span>
                  <span style={{ color: findings[item.key] ? "var(--ink-2)" : "var(--ink-4)" }}>{item.label}</span>
                  {findings[item.key]
                    ? <span className="tag green">✓ Complete</span>
                    : <span className="tag" style={{ background: "var(--surface-2)", color: "var(--ink-4)" }}>Not done</span>
                  }
                </div>
              ))}
            </div>

            {hostawayData && (
              <div className="info-box green" style={{ marginBottom: "1rem" }}>
                Hostaway live data will be included — {hostawayData.occupancy}% occupancy, ${hostawayData.monthlyRevenue.toLocaleString()}/month.
              </div>
            )}

            {error && <div className="info-box" style={{ marginBottom: "1rem", color: "var(--red)" }}>{error}</div>}

            <button className="btn-primary" onClick={generate} disabled={loading}>
              {loading ? "Building your action plan…" : "Generate master action plan"}
            </button>
          </div>

          {(result || loading) && (
            <div className="card">
              <div className="card-header">
                <div className="ai-label">Master Action Plan</div>
                {result && <button className="btn-ghost" onClick={copyPlan}>Copy plan</button>}
              </div>
              <div className={`ai-text ${loading ? "loading" : ""}`}>
                {loading ? "Synthesizing all analyses into a prioritized action plan…" : result}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
