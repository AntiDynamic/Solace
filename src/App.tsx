import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MoodSelector from "./components/MoodSelector";
import AmbientLoopPlayer from "./components/AmbientLoopPlayer";
import LandingPage from "./components/LandingPage";
import MeteorShower from "./components/MeteorShower";
import "./moodbackground.css";
import { moods, type Mood } from "./types/mood";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebase";
import { loginWithGoogle, logout } from "./auth";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

interface Entry {
  id: string;
  text: string;
  createdAt: any;
  updatedAt: any;
  starred?: boolean;
}

type Tab = "journal" | "memories" | "starred" | "sound";

function App() {
  const [user, setUser] = useState<any>(null);
  const [showLanding, setShowLanding] = useState(() => {
    return !localStorage.getItem("hasVisited");
  });

  const [activeTab, setActiveTab] = useState<Tab>("journal");
  const [ambientOn, setAmbientOn] = useState(false);
  const [volume, setVolume] = useState(0.4);

  const [mood, setMood] = useState<Mood | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const [entryText, setEntryText] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);

  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  // STEP 4: Load entries from Firestore in real-time
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "entries"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Entry[];

      setEntries(data);
    });

    return () => unsub();
  }, [user]);

  // Auto-save draft
  useEffect(() => {
    if (!entryText.trim()) return;
    
    const timer = setTimeout(() => {
      localStorage.setItem("draft", entryText);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSaved(timeStr);
      setShowSavedIndicator(true);
      setTimeout(() => setShowSavedIndicator(false), 2000);
    }, 1500);

    return () => clearTimeout(timer);
  }, [entryText]);

  // Load draft on mount
  useEffect(() => {
    const draft = localStorage.getItem("draft");
    if (draft && !entryText) {
      setEntryText(draft);
    }
  }, []);

  // STEP 5: Save entry to Firestore
  const handleSaveEntry = async () => {
    if (!user || !entryText.trim()) return;

    await addDoc(
      collection(db, "users", user.uid, "entries"),
      {
        text: entryText,
        starred: isStarred,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );

    setEntryText("");
    setIsStarred(false);
    localStorage.removeItem("draft");
    setLastSaved(null);
  };

  // STEP 6: Update entry in Firestore
  const handleUpdateEntry = async (id: string) => {
    if (!user) return;

    await updateDoc(
      doc(db, "users", user.uid, "entries", id),
      {
        text: editText,
        updatedAt: serverTimestamp(),
      }
    );

    setEditId(null);
  };

  // STEP 7: Delete entry from Firestore
  const handleDeleteEntry = async (id: string) => {
    if (!user) return;

    await deleteDoc(
      doc(db, "users", user.uid, "entries", id)
    );
  };

  // Toggle star in Firestore
  const handleToggleStar = async (id: string) => {
    if (!user) return;

    const entry = entries.find(e => e.id === id);
    if (!entry) return;

    await updateDoc(
      doc(db, "users", user.uid, "entries", id),
      {
        starred: !entry.starred,
      }
    );
  };

  // Show landing page first
  if (showLanding) {
    return <LandingPage onEnter={() => {
      setShowLanding(false);
      localStorage.setItem("hasVisited", "true");
    }} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0.2, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      <div
        className={`mood-bg ${mood ? "bg-" + mood.toLowerCase() : ""}`}
        style={{ minHeight: "100vh" }}
      >
        {user && <MeteorShower mood={mood} />}
        {!user ? (
          <div className="login-screen">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="login-panel"
            >
              <h1>Solace</h1>
              <p>Your personal emotional sanctuary</p>
              <button onClick={loginWithGoogle} className="primary-btn">
                Continue with Google
              </button>
            </motion.div>
          </div>
        ) : (
          <div className="app-layout">
            <aside className="sidebar">
              <h2 className="sidebar-title">Solace</h2>

              <button
                className={`sidebar-item ${
                  activeTab === "journal" ? "active" : ""
                }`}
                onClick={() => setActiveTab("journal")}
              >
                Journal
              </button>

              <button
                className={`sidebar-item ${
                  activeTab === "memories" ? "active" : ""
                }`}
                onClick={() => setActiveTab("memories")}
              >
                Memories
              </button>

              <button
                className={`sidebar-item ${
                  activeTab === "starred" ? "active" : ""
                }`}
                onClick={() => setActiveTab("starred")}
              >
                ⭐ Starred
              </button>

              <button
                className={`sidebar-item ${
                  activeTab === "sound" ? "active" : ""
                }`}
                onClick={() => setActiveTab("sound")}
              >
                Soundscape
              </button>

              <div className="sidebar-spacer" />

              <button className="sidebar-logout" onClick={logout}>
                Logout
              </button>
            </aside>

            <main className={`workspace ${isWriting ? "focus-mode" : ""}`}>
              <div className="app-shell">
                <AnimatePresence mode="wait">
                  {activeTab === "journal" && (
                    <motion.div
                      key="journal"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="panel"
                    >
                      <MoodSelector
                        mood={mood}
                        setMood={setMood}
                        moods={moods}
                      />

                      <div className="time-context">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', '')}
                      </div>
                      
                      <div className="editor-container">
                        <textarea
                          value={entryText}
                          onChange={(e) => setEntryText(e.target.value)}
                          onFocus={() => setIsWriting(true)}
                          onBlur={() => setIsWriting(false)}
                          placeholder="What's been on your mind lately?"
                          className={`editor ${isWriting ? "writing" : ""}`}
                          autoFocus
                        />
                        
                        {isWriting && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="writing-indicator"
                          >
                            Writing...
                          </motion.div>
                        )}
                        
                        {showSavedIndicator && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="saved-indicator"
                          >
                            Saved {lastSaved && `at ${lastSaved}`}
                          </motion.div>
                        )}
                      </div>

                      {entryText.trim().length > 0 && (
                        <div className="journal-actions">
                          <button
                            onClick={() => setIsStarred(!isStarred)}
                            className={`star-btn ${isStarred ? "starred" : ""}`}
                          >
                            {isStarred ? "⭐ Starred" : "☆ Star this"}
                          </button>
                          <motion.button
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={handleSaveEntry}
                            className="primary-btn save-btn"
                          >
                            Save Entry
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "memories" && (
                    <motion.div
                      key="memories"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="panel"
                    >
                      {entries.map((entry) => (
                        <div key={entry.id} className="entry-card">
                          {editId === entry.id ? (
                            <>
                              <textarea
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="editor small"
                              />
                              <button
                                onClick={() =>
                                  handleUpdateEntry(entry.id)
                                }
                                className="primary-btn"
                              >
                                Save
                              </button>
                            </>
                          ) : (
                            <>
                              <div className="entry-header">
                                <button
                                  onClick={() => handleToggleStar(entry.id)}
                                  className={`star-icon-btn ${entry.starred ? "starred" : ""}`}
                                >
                                  {entry.starred ? "⭐" : "☆"}
                                </button>
                                <small>{entry.createdAt?.toDate?.()?.toLocaleString() || 'Just now'}</small>
                              </div>
                              <p>{entry.text}</p>
                              <div className="entry-actions">
                                <button
                                  onClick={() => {
                                    setEditId(entry.id);
                                    setEditText(entry.text);
                                  }}
                                  className="edit-btn"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteEntry(entry.id)
                                  }
                                  className="delete-btn"
                                >
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {activeTab === "starred" && (
                    <motion.div
                      key="starred"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="panel"
                    >
                      <h2 className="section-title">⭐ Starred Memories</h2>
                      {entries.filter(e => e.starred).length === 0 ? (
                        <div className="empty-state">
                          <p>No starred memories yet.</p>
                          <p>Star your favorite entries to see them here.</p>
                        </div>
                      ) : (
                        entries.filter(e => e.starred).map((entry) => (
                          <div key={entry.id} className="entry-card">
                            {editId === entry.id ? (
                              <>
                                <textarea
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  className="editor small"
                                />
                                <button
                                  onClick={() =>
                                    handleUpdateEntry(entry.id)
                                  }
                                  className="primary-btn"
                                >
                                  Save
                                </button>
                              </>
                            ) : (
                              <>
                                <div className="entry-header">
                                  <button
                                    onClick={() => handleToggleStar(entry.id)}
                                    className={`star-icon-btn ${entry.starred ? "starred" : ""}`}
                                  >
                                    {entry.starred ? "⭐" : "☆"}
                                  </button>
                                  <small>{entry.createdAt?.toDate?.()?.toLocaleString() || 'Just now'}</small>
                                </div>
                                <p>{entry.text}</p>
                                <div className="entry-actions">
                                  <button
                                    onClick={() => {
                                      setEditId(entry.id);
                                      setEditText(entry.text);
                                    }}
                                    className="edit-btn"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDeleteEntry(entry.id)
                                    }
                                    className="delete-btn"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}

                  {activeTab === "sound" && (
                    <motion.div
                      key="sound"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="panel"
                    >
                      <button
                        onClick={() => setAmbientOn((v) => !v)}
                        className="primary-btn"
                      >
                        {ambientOn ? "Turn Off" : "Turn On"}
                      </button>

                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={(e) =>
                          setVolume(Number(e.target.value))
                        }
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AmbientLoopPlayer
                  enabled={ambientOn}
                  volume={volume}
                />
              </div>
            </main>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default App;
