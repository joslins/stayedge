import { useState } from "react";

export default function HostawayConnect({ onConnect, hostawayData }) {
  const [accountId, setAccountId] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function connect() {
    if (!accountId.trim() || !secret.trim()) return;
    setLoading(true); setError("");

    try {
      // Get OAuth token from Hostaway
      const tokenRes = await fetch("https://api.hostaway.com/v1/accessTokens", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: accountId.trim(),
          client_secret: secret.trim(),
          scope: "general",
        }),
      });

      if (!tokenRes.ok) throw new Error("Invalid credentials. Check your Account ID and Client Secret.");
      const tokenData = await tokenRes.json();
      const token = tokenData.access_token;

      // Fetch listings
      const listingsRes = await fetch("https://api.hostaway.com/v1/listings?limit=10", {
        headers: { Authorization: `Bearer ${token}`, "Cache-control": "no-cache" },
      });
      if (!listingsRes.ok) throw new Error("Connected but couldn't fetch listings.");
      const listingsData = await listingsRes.json();
      const listings = listingsData.result || [];

      // Fetch reservations (last 12 months)
      const since = new Date();
      since.setFullYear(since.getFullYear() - 1);
      const resRes = await fetch(
        `https://api.hostaway.com/v1/reservations?limit=100&dateType=checkIn&startDate=${since.toISOString().split("T")[0]}`,
        { headers: { Authorization: `Bearer ${token}`, "Cache-control": "no-cache" } }
      );
      const resData = resRes.ok ? await resRes.json() : { result: [] };
      const reservations = resData.result || [];

      // Calculate summary stats
      const totalNights = reservations.reduce((sum, r) => sum + (r.nights || 0), 0);
      const totalRevenue = reservations.reduce((sum, r) => sum + (parseFloat(r.totalPrice) || 0), 0);
      const avgRate = reservations.length > 0 ? Math.round(totalRevenue / Math.max(totalNights, 1)) : 0;
      const occupancy = Math.min(99, Math.round((totalNights / 365) * 100));
      const monthlyRevenue = Math.round(totalRevenue / 12);

      onConnect({
        propertyName: listings[0]?.name || "Your Property",
        location: listings[0]?.address?.city || "Unknown",
        listings,
        reservations,
        occupancy,
        avgRate,
        monthlyRevenue,
        totalReservations: reservations.length,
        token,
      });

    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  if (hostawayData) {
    return (
      <div>
        <div className="page-hero">
          <h1>Hostaway Connected</h1>
          <p>Live data is powering your analysis tools.</p>
        </div>

        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.25rem" }}>
            <div className="connected-dot" style={{ width: "10px", height: "10px" }} />
            <span style={{ fontSize: "15px", fontWeight: 500, color: "var(--green)" }}>
              {hostawayData.propertyName}
            </span>
          </div>

          <div className="hostaway-stats">
            <div className="stat-box">
              <div className="stat-box-label">Occupancy (12mo)</div>
              <div className="stat-box-value">{hostawayData.occupancy}%</div>
              <div className="stat-box-sub">{hostawayData.totalReservations} reservations</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Avg nightly rate</div>
              <div className="stat-box-value">${hostawayData.avgRate}</div>
              <div className="stat-box-sub">per night</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Monthly revenue</div>
              <div className="stat-box-value">${hostawayData.monthlyRevenue.toLocaleString()}</div>
              <div className="stat-box-sub">12-month avg</div>
            </div>
          </div>

          <div className="info-box green">
            This data is being used to enhance your Listing Analyzer, Booking Analyst, and Action Plan results. No data is stored — it only lives in this browser session.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Hostaway Connect</h1>
        <p>Optional — connect live booking data to supercharge your analysis.</p>
      </div>

      <div className="info-box gold">
        This is completely optional. All other tools work without it. When connected, Claude will use your real occupancy rates, revenue, and booking history instead of relying only on your answers.
      </div>

      <div className="card" style={{ marginTop: "1.25rem" }}>
        <div className="card-header">
          <div className="card-title">Enter your Hostaway API credentials</div>
        </div>

        <div style={{ fontSize: "13px", color: "var(--ink-3)", marginBottom: "1.25rem", lineHeight: "1.7" }}>
          Find these in your Hostaway account under Settings → API & Integrations. Your credentials are only used for this session and are never stored or shared.
        </div>

        <div className="field">
          <label>Account ID (Client ID)</label>
          <input
            placeholder="Your Hostaway account ID"
            value={accountId}
            onChange={e => setAccountId(e.target.value)}
            type="text"
          />
        </div>

        <div className="field">
          <label>Client Secret</label>
          <input
            placeholder="Your Hostaway client secret"
            value={secret}
            onChange={e => setSecret(e.target.value)}
            type="password"
          />
        </div>

        {error && (
          <div className="info-box" style={{ marginBottom: "1rem", color: "var(--red)", borderColor: "#e8b0a8", background: "var(--red-light)" }}>
            {error}
          </div>
        )}

        <button className="btn-primary" onClick={connect} disabled={loading || !accountId.trim() || !secret.trim()}>
          {loading ? "Connecting to Hostaway…" : "Connect Hostaway"}
        </button>

        <div style={{ marginTop: "1.25rem", padding: "12px", background: "var(--bg)", borderRadius: "var(--radius)", fontSize: "12px", color: "var(--ink-3)", lineHeight: "1.7" }}>
          <strong style={{ color: "var(--ink-2)" }}>Privacy note:</strong> This app connects directly to Hostaway's API using your credentials. It reads booking data only — it cannot make changes to your account. No data is sent anywhere except to Claude for analysis. Credentials are not saved when you close the browser.
        </div>
      </div>
    </div>
  );
}
