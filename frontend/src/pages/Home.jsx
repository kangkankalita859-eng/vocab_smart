import { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import MobileSidebar from "../components/MobileSidebar";
import PYQDisplay from "../components/PYQDisplay";
import useMobile from "../hooks/useMobile";
import Constitution from "./Constitution";
import StudyContent from "../components/StudyContent";
import { constitutionTopics } from "../data/constitutionTopics";
import "../styles/study-content.css";

// Data structure for subject-specific content
const subjectContent = {
  maths: {
    title: "Mathematics Preparation",
    modules: [
      {
        title: "📝 PYQ",
        description: "Previous Year Questions with solutions",
        status: "available",
        color: "#ff6b6b"
      },
      {
        title: "📋 Formulas", 
        description: "Important formulas and shortcuts",
        status: "available",
        color: "#4ecdc4"
      },
      {
        title: "🧪 Test",
        description: "Practice tests and quizzes",
        status: "available", 
        color: "#45b7d1"
      },
      {
        title: "📚 Study Material",
        description: "Comprehensive study notes",
        status: "coming-soon",
        color: "#96ceb4"
      }
    ]
  },
  english: {
    title: "English Preparation", 
    modules: [
      {
        title: "📖 Vocabulary",
        description: "Build your vocabulary with words and meanings",
        status: "available",
        color: "#388e3c"
      },
      {
        title: "📝 Grammar",
        description: "Grammar rules and exercises",
        status: "available",
        color: "#7b1fa2"
      },
      {
        title: "🧪 Test",
        description: "English comprehension and grammar tests",
        status: "available",
        color: "#45b7d1"
      },
      {
        title: "📚 Reading Material",
        description: "Reading passages and comprehension",
        status: "coming-soon",
        color: "#96ceb4"
      }
    ]
  },
  reasoning: {
    title: "Reasoning Preparation",
    modules: [
      {
        title: "🧩 Logical Reasoning",
        description: "Logical and analytical reasoning problems",
        status: "available",
        color: "#ff9800"
      },
      {
        title: "📈 Data Interpretation",
        description: "Data analysis and interpretation skills",
        status: "available",
        color: "#9c27b0"
      },
      {
        title: "🧪 Test",
        description: "Reasoning ability tests",
        status: "available",
        color: "#45b7d1"
      },
      {
        title: "📚 Practice Sets",
        description: "Additional practice questions",
        status: "coming-soon",
        color: "#96ceb4"
      }
    ]
  },
  gs: {
    title: "General Studies Preparation",
    modules: [
      {
        title: "📚 Current Affairs",
        description: "Latest current affairs and news",
        status: "available",
        color: "#f44336"
      },
      {
        title: "🌍 Geography",
        description: "Indian and World Geography",
        status: "available",
        color: "#2196f3",
        subtopics: ["India Map", "Physical Geography", "World Geography"]
      },
      {
        title: "📜 Constitution of India",
        description: "Complete guide to Indian Constitution",
        status: "available",
        color: "#795548"
      },
      {
        title: "🧪 Test",
        description: "General Studies mock tests",
        status: "coming-soon",
        color: "#96ceb4"
      }
    ]
  }
};

const generalStudiesSubjects = [
  {
    title: "📜 Constitution of India",
    description: "Quick revision and detailed notes on the Constitution",
    topic: "Constitution of India",
    color: "#795548",
    status: "available"
  },
  {
    title: "🌍 Geography",
    description: "Indian and world geography, maps, and physical features",
    topic: "Geography",
    color: "#2196f3",
    status: "available"
  },
  { title: "🏛️ Polity", description: "Government, institutions, and political processes", color: "#7b1fa2", status: "coming-soon" },
  { title: "🔬 Science", description: "Important science concepts for General Studies", color: "#4caf50", status: "coming-soon" },
  { title: "📰 Current Affairs", description: "Important national and international updates", color: "#ff9800", status: "coming-soon" }
];

export default function Home({ accountMenu, onStart, onIdioms, onSynonymsAntonyms, onHomonymsHomophones, onEnglishVocab, onGrammar, onNarration, onVoiceChange, onError, onSentenceImprovement, onVocabTest, onGeometry, onGeography, onIndiaMap, onMapDrawing, onConstitution, onSchedules, onParts }) {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [showPYQ, setShowPYQ] = useState(false);
  const [showConstitution, setShowConstitution] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isMobile } = useMobile();
  const topicSectionRef = useRef(null);
  const contentPanelRef = useRef(null);

  useEffect(() => {
    if (selectedTopic.startsWith("constitution:")) {
      contentPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedTopic]);

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedTopic(""); // Reset topic when changing subject
    setShowConstitution(false); // Clear Constitution view when changing subject
    console.log('Selected subject:', subject);
    setTimeout(() => {
      topicSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 0);
  };

  const handleTopicSelect = (topic) => {
    if (topic === 'Constitution of India') {
      if (onConstitution) {
        onConstitution();
      } else {
        setShowConstitution(true);
      }
      return;
    }

    setSelectedTopic(topic);
    setShowConstitution(false); // Clear Constitution view when selecting new topic
    console.log('Selected topic:', topic);

    setTimeout(() => {
      topicSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 0);
  };

  const handleModuleClick = (module) => {
    console.log('Clicked module:', module);
    // Check if we're in English subject and Grammar subtopic
    if (selectedSubject === 'english' && selectedTopic === 'Grammar') {
      // Handle grammar topics
      if (module.title.includes('Narration')) {
        onNarration();
      } else if (module.title.includes('Voice')) {
        onVoiceChange();
      } else if (module.title.includes('Common Error')) {
        onError({ start: 0, limit: 250 });
      } else if (module.title.includes('Improvement')) {
        onSentenceImprovement({ start: 0, limit: 250 });
      }
    } else if (selectedSubject === 'english' && selectedTopic === 'Vocabulary') {
      // Show vocabulary boxes
      if (module.title.includes('One Word') || module.title.includes('Vocabulary')) {
        onStart({ start: 0, limit: 250 });
      } else if (module.title.includes('Idioms')) {
        onIdioms({ start: 0, limit: 250 });
      } else if (module.title.includes('Synonyms')) {
        onSynonymsAntonyms({ start: 0, limit: 250 });
      } else if (module.title.includes('Homonyms')) {
        onHomonymsHomophones({ start: 0, limit: 250 });
      } else if (module.title.includes('Geometry')) {
        onGeometry();
      } else if (module.title.includes('Test')) {
        onVocabTest();
      }
    } else {
      // Default handling for other modules
      if (module.title.includes('Vocabulary') || module.title.includes('One Word')) {
        onStart({ start: 0, limit: 250 });
      } else if (module.title.includes('Idioms & Phrases')) {
        onIdioms({ start: 0, limit: 250 });
      } else if (module.title.includes('PYQ')) {
        setShowPYQ(true);
      } else if (module.title.includes('Geography')) {
        // Handle geography subtopics
        if (selectedSubject === 'gs' && selectedTopic === 'Geography') {
          // This will be handled by subtopic selection
          return;
        } else {
          // Show geography subtopics
          setSelectedSubject('gs');
          setSelectedTopic('Geography');
        }
      } else if (module.title.includes('India Map')) {
        onIndiaMap();
      } else if (module.title.includes('Grammar')) {
        alert(`${module.title} functionality will be implemented soon!`);
      } else {
        alert(`${module.title} functionality will be implemented soon!`);
      }
    }
  };

  const handleBackToModules = () => {
    setShowPYQ(false);
    setShowConstitution(false);
  };

  const handleViewSchedules = () => {
    setShowConstitution(false);
    // Navigate to schedules using the prop from App.jsx
    if (onSchedules) {
      onSchedules();
    } else {
      console.log('Cannot navigate to schedules - no onSchedules prop available');
    }
  };

  const handleViewParts = () => {
    setShowConstitution(false);
    // Navigate to parts using the prop from App.jsx
    if (onParts) {
      onParts();
    } else {
      console.log('Cannot navigate to parts - no onParts prop available');
    }
  };

  return (
    <div style={mainContainer}>
      {accountMenu}
      {/* SIDEBAR - Desktop or Mobile */}
      {isMobile ? (
        <MobileSidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onSubjectSelect={handleSubjectSelect}
          onSubtopicSelect={handleTopicSelect}
        />
      ) : (
        <Sidebar 
          onSubjectSelect={handleSubjectSelect}
          onSubtopicSelect={handleTopicSelect}
        />
      )}
      
      {/* MAIN CONTENT */}
      <div ref={contentPanelRef} style={content}>
        {selectedSubject === "gs" && selectedTopic.startsWith("constitution:") ? (
          <StudyContent
            topicId={selectedTopic.split(":")[1]}
            onBack={() => setSelectedTopic("Constitution of India")}
          />
        ) : showPYQ ? (
          <PYQDisplay 
            subject={selectedSubject}
            topic={selectedTopic}
            onBack={handleBackToModules}
          />
        ) : showConstitution ? (
          <Constitution 
            onGoHome={handleBackToModules}
            onViewSchedules={handleViewSchedules}
            onViewParts={handleViewParts}
          />
        ) : (
          <>
            {/* Mobile Navigation Bar */}
            {isMobile && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #e0e0e0',
                zIndex: 1000,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <button
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '6px',
                    border: '1px solid #ccc',
                    backgroundColor: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px'
                  }}
                  onClick={() => setMobileMenuOpen(true)}
                >
                  ☰
                </button>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>
                  Smart Vocabulary Trainer
                </span>
                <div style={{ width: '44px' }} />
              </div>
            )}
            
              {!isMobile && (
                <h1 style={title}>
                  {selectedSubject && subjectContent[selectedSubject]
                    ? subjectContent[selectedSubject].title 
                    : "Smart Vocabulary Trainer"
                  }
                </h1>
              )}
            
              {!isMobile && (
                <p style={subtitle}>
                  {selectedSubject === "gs" && !selectedTopic
                    ? "Choose a General Studies subject to start your preparation"
                    : selectedTopic === "Constitution of India"
                      ? "Choose a Constitution topic for quick revision and detailed notes"
                      : selectedTopic
                        ? `Choose a resource for ${selectedTopic} to start your preparation`
                        : "Choose a section to start your preparation"}
                </p>
              )}
            
            {/* Display selected subject and topic */}
            {selectedTopic && (
                <div style={{
                  backgroundColor: "#f0f8ff",
                  border: "1px solid #2196f3",
                borderRadius: "8px",
                padding: "16px",
                marginBottom: "24px",
                textAlign: "center"
              }}>
                  {selectedSubject && (
                    <p style={{ margin: "0", fontSize: "16px", color: "#1976d2" }}>
                      <strong>Selected Subject:</strong> {selectedSubject.charAt(0).toUpperCase() + selectedSubject.slice(1)}
                    </p>
                )}
                {selectedTopic && (
                  <p style={{ margin: "8px 0 0 0", fontSize: "16px", color: "#7b1fa2" }}>
                    <strong>Selected Topic:</strong> {selectedTopic}
                  </p>
                )}
              </div>
            )}
            
            {selectedTopic && (
              <button
                onClick={() => setSelectedTopic("")}
                style={{
                  marginBottom: "20px",
                  padding: "8px 16px",
                  backgroundColor: "#007bff",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px"
                }}
              >
                {selectedTopic === "Constitution of India" ? "← All General Studies subjects" : "← Back to Topics"}
              </button>
            )}
            
              <div ref={topicSectionRef} style={grid}>
              {selectedSubject === "gs" && !selectedTopic ? (
                generalStudiesSubjects.map((subject) => (
                  <div
                    key={subject.title}
                    style={{
                      ...card,
                      borderColor: subject.status === "available" ? subject.color : "#e0e0e0",
                      opacity: subject.status === "available" ? 1 : 0.65,
                      cursor: subject.status === "available" ? "pointer" : "not-allowed"
                    }}
                    onClick={() => subject.status === "available" && setSelectedTopic(subject.topic)}
                  >
                    <h3>{subject.title}</h3>
                    <p>{subject.description}</p>
                    <span style={{
                      ...activeTag,
                      backgroundColor: subject.status === "available" ? subject.color : "#6c757d"
                    }}>
                      {subject.status === "available" ? "Available" : "Coming Soon"}
                    </span>
                  </div>
                ))
              ) : selectedSubject === "gs" && selectedTopic === "Constitution of India" ? (
                constitutionTopics.map((topic) => (
                  <div
                    key={topic.id}
                    style={{ ...card, borderColor: "#795548" }}
                    onClick={() => setSelectedTopic(`constitution:${topic.id}`)}
                  >
                    <h3>{topic.title}</h3>
                    <p>Quick revision and detailed study notes</p>
                    <span style={{ ...activeTag, backgroundColor: "#795548" }}>Available</span>
                  </div>
                ))
              ) : selectedTopic ? (
                // Show resources only after a sidebar subtopic is selected
                    // Show modules when both subject and topic are selected
                    selectedSubject === 'english' && selectedTopic === 'Vocabulary' ? (
                    // Show vocabulary-specific modules
                    <>
                      <div style={{ ...card, borderColor: "#388e3c" }} onClick={() => onStart({ start: 0, limit: 250 })}>
                        <h3>📖 One Word Substitution</h3>
                        <p>View complete vocabulary list with meanings</p>
                        <span style={{ ...activeTag, backgroundColor: "#388e3c" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#e67e22" }} onClick={() => onIdioms({ start: 0, limit: 250 })}>
                        <h3>🎭 Idioms & Phrases</h3>
                        <p>Learn idioms and phrases with SSC exam counts</p>
                        <span style={{ ...activeTag, backgroundColor: "#e67e22" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#9c27b0" }} onClick={() => onSynonymsAntonyms({ start: 0, limit: 250 })}>
                        <h3>🔄 Synonyms & Antonyms</h3>
                        <p>Learn synonyms and antonyms with Hindi meanings</p>
                        <span style={{ ...activeTag, backgroundColor: "#9c27b0" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#3b82f6" }} onClick={() => onHomonymsHomophones({ start: 0, limit: 250 })}>
                        <h3>🧠 Homonyms & Homophones</h3>
                        <p>Learn confusing words with visuals for faster memory</p>
                        <span style={{ ...activeTag, backgroundColor: "#3b82f6" }}>Available</span>
                      </div>
                    </>
                  ) : selectedSubject === 'english' && selectedTopic === 'Grammar' ? (
                    // Show grammar topics
                    <>
                      <div style={{ ...card, borderColor: "#7b1fa2" }} onClick={() => handleModuleClick({ title: "📝 Narration" })}>
                        <h3>📝 Narration</h3>
                        <p>Learn Direct and Indirect Speech with examples</p>
                        <span style={{ ...activeTag, backgroundColor: "#7b1fa2" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#ff9800" }} onClick={() => handleModuleClick({ title: "🗣️ Voice Change" })}>
                        <h3>🗣️ Voice Change</h3>
                        <p>Practice Active and Passive Voice transformation</p>
                        <span style={{ ...activeTag, backgroundColor: "#ff9800" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#4caf50" }} onClick={() => handleModuleClick({ title: "❌ Common Error" })}>
                        <h3>❌ Common Error</h3>
                        <p>Identify and correct common grammatical errors</p>
                        <span style={{ ...activeTag, backgroundColor: "#4caf50" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#2196f3" }} onClick={() => handleModuleClick({ title: "✨ Improvement of Sentences" })}>
                        <h3>✨ Improvement of Sentences</h3>
                        <p>Learn techniques to improve sentence quality and clarity</p>
                        <span style={{ ...activeTag, backgroundColor: "#2196f3" }}>Available</span>
                      </div>
                    </>
                  ) : selectedSubject === 'gs' && selectedTopic === 'Geography' ? (
                    // Show geography subtopics
                    <>
                      <div style={{ ...card, borderColor: "#2196f3" }} onClick={() => onIndiaMap()}>
                        <h3>🗺️ India Map</h3>
                        <p>Interactive India Political Map with state information</p>
                        <span style={{ ...activeTag, backgroundColor: "#2196f3" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#4caf50" }} onClick={() => onMapDrawing()}>
                        <h3>🏔️ Physical Geography</h3>
                        <p>Draw state boundaries manually using mouse cursor</p>
                        <span style={{ ...activeTag, backgroundColor: "#4caf50" }}>Available</span>
                      </div>
                      
                      <div style={{ ...card, borderColor: "#ff9800" }} onClick={() => alert('World Geography coming soon!')}>
                        <h3>🌍 World Geography</h3>
                        <p>Countries, continents, and world geographical features</p>
                        <span style={{ ...activeTag, backgroundColor: "#ff9800" }}>Coming Soon</span>
                      </div>
                    </>
                  ) : (
                    // Show default modules for other subtopics
                    subjectContent[selectedSubject].modules.map((module, index) => (
                      <div
                        key={index}
                        style={{
                          ...card,
                          borderColor: module.status === "available" ? module.color : "#e0e0e0",
                          opacity: module.status === "available" ? 1 : 0.6,
                          cursor: module.status === "available" ? "pointer" : "not-allowed"
                        }}
                        onClick={() => module.status === "available" && handleModuleClick(module)}
                      >
                        <h3>{module.title}</h3>
                        <p>{module.description}</p>
                        <span style={{
                          ...activeTag,
                          backgroundColor: module.status === "available" ? module.color : "#6c757d"
                        }}>
                          {module.status === "available" ? "Available" : "Coming Soon"}
                        </span>
                      </div>
                    ))
                  )
              ) : (
                // Show default modules when no subject/topic is selected
                <>
                  
                  
                  {/* ACTIVE MODULE */}
                  <div
                    style={{ ...card, borderColor: "#388e3c" }}
                    onClick={() => onStart({ start: 0, limit: 250 })}
                  >
                    <h3>📖 One Word Substitution</h3>
                    <p>View complete vocabulary list with meanings</p>
                    <span style={{ ...activeTag, backgroundColor: "#388e3c" }}>Available</span>
                  </div>

                  {/* IDIOMS & PHRASES MODULE */}
                  <div
                    style={{ ...card, borderColor: "#e67e22" }}
                    onClick={() => onIdioms({ start: 0, limit: 250 })}
                  >
                    <h3>🎭 Idioms & Phrases</h3>
                    <p>Learn idioms and phrases with SSC exam counts</p>
                    <span style={{ ...activeTag, backgroundColor: "#e67e22" }}>Available</span>
                  </div>

                  {/* SYNONYMS & ANTONYMS MODULE */}
                  <div
                    style={{ ...card, borderColor: "#9c27b0" }}
                    onClick={() => onSynonymsAntonyms({ start: 0, limit: 250 })}
                  >
                    <h3>🔄 Synonyms & Antonyms</h3>
                    <p>Learn synonyms and antonyms with Hindi meanings</p>
                    <span style={{ ...activeTag, backgroundColor: "#9c27b0" }}>Available</span>
                  </div>

                  {/* HOMONYMS & HOMOPHONES MODULE */}
                  <div
                    style={{ ...card, borderColor: "#3b82f6" }}
                    onClick={() => onHomonymsHomophones({ start: 0, limit: 250 })}
                  >
                    <h3>🧠 Homonyms &amp; Homophones</h3>
                    <p>Learn confusing words with visuals for faster memory</p>
                    <span style={{ ...activeTag, backgroundColor: "#3b82f6" }}>Available</span>
                  </div>

                  <Module title="Spelling" />
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- REUSABLE MODULE ---------- */
function Module({ title }) {
  return (
    <div style={{ ...card, opacity: 0.6, cursor: "not-allowed" }}>
      <h3>{title}</h3>
      <p>Coming soon</p>
      <span style={soonTag}>Coming Soon</span>
    </div>
  );
}

/* ---------- STYLES ---------- */
const mainContainer = {
  display: "flex",
  height: "100vh",
  position: "relative"
};

const content = {
  flex: 1,
  padding: "40px",
  paddingTop: "80px", // Add padding for fixed navbar
  overflowY: "auto",
  marginLeft: "0px", // No margin on mobile
};

const title = {
  fontSize: "32px",
  fontWeight: "700",
  color: "#2c3e50",
  marginBottom: "16px",
  textAlign: "center"
};

const subtitle = {
  fontSize: "18px",
  color: "#6c757d",
  textAlign: "center",
  marginBottom: "40px"
};

const grid = {
  maxWidth: "900px",
  margin: "0 auto",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "24px",
};

const card = {
  background: "#ffffff",
  borderRadius: "14px",
  padding: "24px",
  border: "2px solid #e0e0e0",
  boxShadow: "0 10px 20px rgba(0,0,0,0.08)",
  cursor: "pointer",
  position: "relative",
  minHeight: "140px",
};

const activeTag = {
  display: "inline-block",
  padding: "6px 12px",
  backgroundColor: "#388e3c",
  color: "white",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: "600",
  marginTop: "12px"
};

const soonTag = {
  display: "inline-block",
  padding: "6px 12px",
  backgroundColor: "#6c757d",
  color: "white",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: "600",
  marginTop: "12px"
};
