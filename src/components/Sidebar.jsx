const NAV = [
  { key: "listing", icon: "🔍", label: "Listing Analyzer" },
  { key: "competitor", icon: "⚖️", label: "Competitor Compare" },
  { key: "booking", icon: "📊", label: "Booking Analyst" },
  { key: "hostaway", icon: "🔗", label: "Hostaway Connect" },
  { key: "action", icon: "✅", label: "Action Plan" },
];

export default function Sidebar({ activeTab, setActiveTab, findings }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-label">Tools</div>
      {NAV.map(item => (
        <div key={item.key} className="sidebar-section">
          <button
            className={`sidebar-btn ${activeTab === item.key ? "active" : ""}`}
            onClick={() => setActiveTab(item.key)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
            {findings[item.key] && <span className="sidebar-dot" title="Analysis ready" />}
          </button>
        </div>
      ))}
    </nav>
  );
}
