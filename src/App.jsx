import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ListingAnalyzer from "./components/ListingAnalyzer";
import BookingAnalyst from "./components/BookingAnalyst";
import HostawayConnect from "./components/HostawayConnect";
import CompetitorSnapshot from "./components/CompetitorSnapshot";
import ActionPlan from "./components/ActionPlan";
import "./index.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("listing");
  const [hostawayData, setHostawayData] = useState(null);
  const [findings, setFindings] = useState({});

  // Listing Analyzer state
  const [listingText, setListingText] = useState("");
  const [listingUrl, setListingUrl] = useState("");
  const [listingResult, setListingResult] = useState("");

  // Booking Analyst state
  const [bookingAnswers, setBookingAnswers] = useState({});
  const [bookingResult, setBookingResult] = useState("");

  // Competitor state
  const [myListing, setMyListing] = useState("");
  const [comp1, setComp1] = useState("");
  const [comp2, setComp2] = useState("");
  const [comp3, setComp3] = useState("");
  const [competitorResult, setCompetitorResult] = useState("");

  // Action Plan state
  const [actionResult, setActionResult] = useState("");

  const addFinding = (key, text) => setFindings(p => ({ ...p, [key]: text }));

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⌂</span>
            <span className="logo-text">StayEdge</span>
            <span className="logo-tag">v2 · STR Intelligence</span>
          </div>
          <div className="header-right">
            {hostawayData ? (
              <div className="connected-badge">
                <span className="connected-dot" />
                Hostaway connected — {hostawayData.propertyName}
              </div>
            ) : (
              <button className="connect-btn" onClick={() => setActiveTab("hostaway")}>
                + Connect Hostaway
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="layout">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} findings={findings} />
        <main className="main">
          <div style={{ display: activeTab === "listing" ? "block" : "none" }}>
            <ListingAnalyzer
              hostawayData={hostawayData}
              onFinding={t => addFinding("listing", t)}
              text={listingText} setText={setListingText}
              url={listingUrl} setUrl={setListingUrl}
              result={listingResult} setResult={setListingResult}
            />
          </div>
          <div style={{ display: activeTab === "booking" ? "block" : "none" }}>
            <BookingAnalyst
              hostawayData={hostawayData}
              onFinding={t => addFinding("booking", t)}
              answers={bookingAnswers} setAnswers={setBookingAnswers}
              result={bookingResult} setResult={setBookingResult}
            />
          </div>
          <div style={{ display: activeTab === "hostaway" ? "block" : "none" }}>
            <HostawayConnect onConnect={setHostawayData} hostawayData={hostawayData} />
          </div>
          <div style={{ display: activeTab === "competitor" ? "block" : "none" }}>
            <CompetitorSnapshot
              onFinding={t => addFinding("competitor", t)}
              myListing={myListing} setMyListing={setMyListing}
              comp1={comp1} setComp1={setComp1}
              comp2={comp2} setComp2={setComp2}
              comp3={comp3} setComp3={setComp3}
              result={competitorResult} setResult={setCompetitorResult}
            />
          </div>
          <div style={{ display: activeTab === "action" ? "block" : "none" }}>
            <ActionPlan
              findings={findings}
              hostawayData={hostawayData}
              result={actionResult}
              setResult={setActionResult}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
