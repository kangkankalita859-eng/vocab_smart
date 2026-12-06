import { useEffect, useState } from "react";

import SessionNav from "../components/SessionNav";
import MobileSidebar from "../components/MobileSidebar";

import { fetchVocab } from "../services/vocabService";
import { hasPersistedData, getDeckStats } from "../services/deckPersistenceService";

import useMobile from "../hooks/useMobile";
import "../styles/vocab-page.css";



export default function ReadVocab({

  config,

  onGoCards,

  onGoTest,

  onUpdateConfig,

  onGoHome,

}) {

  const [vocab, setVocab] = useState([]);

  const [loading, setLoading] = useState(true);

  const { isMobile } = useMobile();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [sscOnly, setSscOnly] = useState(false);

  const [sortByExamFrequency, setSortByExamFrequency] = useState(false);

  const [showPersistedInfo, setShowPersistedInfo] = useState(false);

  const [deckStats, setDeckStats] = useState({
    unknownCount: 0,
    savedDeckCount: 0,
    inProgressCount: 0,
  });



  /* -------- CHECK PERSISTED DATA -------- */

  useEffect(() => {
    if (hasPersistedData('vocab')) {
      const stats = getDeckStats('vocab');
      setDeckStats(stats);
      setShowPersistedInfo(true);
    }
  }, []);

  /* -------- FETCH VOCAB BASED ON RANGE -------- */



  useEffect(() => {

    // Ensure we have a valid config

    const safeConfig = config || { start: 0, limit: 20 };

    

    setLoading(true);

    fetchVocab(safeConfig.start, safeConfig.limit)

      .then((data) => {

        if (data.status === 'success') {

          setVocab(data.data);

        } else {

          console.error('API Error:', data.message);

        }

        setLoading(false);

      })

      .catch((error) => {

        console.error('Fetch error:', error);

        setLoading(false);

      });

  }, [config]);



  /* -------- LOADING -------- */



  if (loading) {

    return <p style={{ textAlign: "center" }}>Loading vocabulary…</p>;

  }



  /* -------- UI -------- */

  const filteredVocab = sscOnly
    ? vocab.filter((item) => Number(item.sscCount || 0) >= 1)
    : vocab;

  // Sort by exam frequency if toggle is on
  const displayedVocab = sortByExamFrequency
    ? [...filteredVocab].sort((a, b) => {
        const aCount = Number(a.sscCount || 0);
        const bCount = Number(b.sscCount || 0);
        return bCount - aCount; // Descending order - highest count first
      })
    : filteredVocab;



  return (
    <>
      {/* NAV BAR */}
      <SessionNav
        mode="Read"
        mobileReadNavLayout="reference"
        config={config}
        onApplyRange={onUpdateConfig}
        onGoRead={() => {}}
        onGoCards={onGoCards}
        onGoTest={onGoTest}
        testLabel="📝 Exam"
        onGoHome={onGoHome}
        showVocabLink
        showSscFilter
        sscOnly={sscOnly}
        onToggleSscOnly={setSscOnly}
        showExamFrequencySort={!isMobile}
        sortByExamFrequency={sortByExamFrequency}
        onToggleSortByExamFrequency={setSortByExamFrequency}
        isMobile={isMobile}
        onMenuToggle={() => setMobileMenuOpen(true)}
      />

      <div
        style={{
          ...page,
          ...(!isMobile ? {} : mobilePage),
          background: isMobile ? "#fff" : page.background,
        }}
      >
        {/* PERSISTED DATA INFO */}
        {showPersistedInfo && (
          <div style={persistedInfo}>
            <div style={persistedInfoContent}>
              <span style={persistedInfoIcon}>📚</span>
              <div>
                <strong>You have saved vocabulary to review!</strong>
                <div style={persistedInfoDetails}>
                  {deckStats.unknownCount > 0 && (
                    <span>• {deckStats.unknownCount} unknown cards ready for revision</span>
                  )}
                  {deckStats.savedDeckCount > 0 && (
                    <span>• {deckStats.savedDeckCount} saved decks</span>
                  )}
                  {deckStats.inProgressCount > 0 && (
                    <span>• Continue your saved session with {deckStats.inProgressCount} cards remaining</span>
                  )}
                </div>
              </div>
              <button 
                style={persistedInfoClose}
                onClick={() => setShowPersistedInfo(false)}
              >
                ✕
              </button>
            </div>
            <div style={persistedInfoActions}>
              <button 
                style={persistedInfoButton}
                onClick={() => {
                  onGoCards();
                  setShowPersistedInfo(false);
                }}
              >
                🃏 Go to Flash Cards
              </button>
            </div>
          </div>
        )}
        
        <div style={isMobile ? mobileContainer : container}>
          <h2 style={isMobile ? mobileHeading : heading}>Read & Memorize Vocabulary</h2>
          {isMobile && (
            <label style={mobileSortFilter}>
              <input
                type="checkbox"
                checked={sortByExamFrequency}
                onChange={(event) => setSortByExamFrequency(event.target.checked)}
              />
              By Frequency
            </label>
          )}

          <div className="vocab-table-wrapper">
          <table className="vocab-table" style={isMobile ? mobileTable : table}>
            <thead>
              <tr>
                <th style={isMobile ? { ...mobileTh, width: "6%" } : { ...th, width: "6%" }}>SN</th>
                <th style={isMobile ? { ...mobileTh, width: "19%" } : { ...th, width: "19%" }}>Phrase / Meaning</th>
                <th style={isMobile ? { ...mobileTh, width: "12%" } : { ...th, width: "12%" }}>One Word</th>
                <th style={isMobile ? { ...mobileTh, width: "12%" } : { ...th, width: "12%" }}>Hindi</th>
                <th style={isMobile ? { ...mobileTh, width: "11%" } : { ...th, width: "11%" }}>Exam Count</th>
                <th style={isMobile ? { ...mobileTh, width: "22%" } : { ...th, width: "22%" }}>Example Sentence</th>
                <th style={isMobile ? { ...mobileTh, width: "18%" } : { ...th, width: "18%" }}>Synonyms</th>
              </tr>
            </thead>

            <tbody>
              {displayedVocab.map((item) => (
                <tr key={item.id}>
                  <td style={isMobile ? mobileTd : td}>{item.id}</td>
                  <td style={isMobile ? mobileTd : td}>{item.meaning}</td>
                  <td style={{ ...(isMobile ? mobileTd : td), fontWeight: "600" }}>
                    {item.word}
                  </td>
                  <td style={isMobile ? mobileTd : td}>{item.hindiMeaning}</td>
                  <td style={{ ...(isMobile ? mobileTd : td), textAlign: "center", fontWeight: "600", color: "#e74c3c" }}>
                    {Number(item.sscCount || 0)} ({Number(item.otherExamCount || 0)})
                  </td>
                  <td
                    style={{
                      ...(isMobile ? mobileTd : td),
                      fontStyle: "italic",
                      color: "#444",
                      ...(isMobile ? {} : { maxWidth: "300px" }),
                    }}
                  >
                    {item.example ? item.example : "—" }
                  </td>
                  <td style={{ ...(isMobile ? mobileTd : td), ...(isMobile ? {} : { maxWidth: "150px" }) }}>
                    {item.synonyms.map((synonym, index) => (
                      <div key={index} style={{ fontSize: isMobile ? "7px" : "0.85rem" }}>
                        {synonym}
                      </div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {displayedVocab.length === 0 && (
            <p style={{ marginTop: "16px", color: "#777" }}>
              No vocabulary found for the selected range.
            </p>
          )}
        </div>
      </div>

      {/* Mobile sidebar only - no desktop sidebar */}
      {isMobile && (
        <MobileSidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onSubjectSelect={() => {}}
          onSubtopicSelect={() => {}}
        />
      )}
    </>
  );

}


/* ---------------- STYLES ---------------- */

const page = {
  minHeight: "calc(100vh - 60px)",
  background: "#f5f5f5",
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start",
  paddingTop: "80px",
  marginLeft: "0px",
};

const mobilePage = {
  minHeight: "calc(100vh - 50px)",
  flexDirection: "column",
  alignItems: "center",
  paddingTop: "40px",
};

const mobileContainer = {
  width: "100%",
  padding: "12px 4px",
  boxSizing: "border-box",
};

const mobileHeading = {
  margin: "0 6px 10px",
  fontSize: "18px",
  lineHeight: "1.15",
};

const mobileSortFilter = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "4px",
  margin: "0 6px 8px",
  fontSize: "10px",
  whiteSpace: "nowrap",
};

const mobileTable = {
  width: "100%",
  tableLayout: "fixed",
  borderCollapse: "collapse",
  fontSize: "7.5px",
  lineHeight: "1.25",
};

const mobileTh = {
  border: "1px solid #ccc",
  padding: "3px 1px",
  background: "#eee",
  textAlign: "left",
  overflowWrap: "break-word",
  wordBreak: "break-word",
  verticalAlign: "middle",
};

const mobileTd = {
  border: "1px solid #ccc",
  padding: "4px 2px",
  verticalAlign: "top",
  overflowWrap: "break-word",
  wordBreak: "break-word",
};

const container = {
  width: "95%",
  maxWidth: "1200px",
  padding: "24px",
  boxSizing: "border-box",
};

const heading = {
  marginBottom: "16px",
};

const table = {
  width: "100%",
  borderCollapse: "collapse",
  tableLayout: "fixed",
  fontSize: "14px",
};

const th = {
  border: "1px solid #ccc",
  padding: "8px",
  background: "#eee",
  textAlign: "left",
};

const td = {
  border: "1px solid #ccc",
  padding: "8px",
  verticalAlign: "top",
};

const persistedInfo = {
  background: "#e3f2fd",
  border: "1px solid #2196f3",
  borderRadius: "8px",
  padding: "16px",
  marginBottom: "20px",
  boxShadow: "0 2px 8px rgba(33, 150, 243, 0.15)",
};

const persistedInfoContent = {
  display: "flex",
  alignItems: "flex-start",
  gap: "12px",
  marginBottom: "12px",
};

const persistedInfoIcon = {
  fontSize: "20px",
  marginTop: "2px",
};

const persistedInfoDetails = {
  fontSize: "13px",
  color: "#666",
  marginTop: "4px",
  display: "flex",
  flexDirection: "column",
  gap: "2px",
};

const persistedInfoClose = {
  marginLeft: "auto",
  background: "none",
  border: "none",
  fontSize: "16px",
  cursor: "pointer",
  color: "#666",
  padding: "4px",
};

const persistedInfoActions = {
  display: "flex",
  gap: "10px",
};

const persistedInfoButton = {
  background: "#2196f3",
  color: "white",
  border: "none",
  padding: "8px 16px",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "500",
  transition: "background 0.2s ease",
};

