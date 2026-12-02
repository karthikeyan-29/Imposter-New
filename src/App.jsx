import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, ChevronRight, Eye, EyeOff, Gamepad2,
  Plus, RotateCcw, ShieldAlert, Sparkles, Users, UserPlus, Volume2
} from "lucide-react";

const parseWords = (value) => [...new Set(value.split(",").map((w) => w.trim()).filter(Boolean))];

function App() {
  const [wordsText, setWordsText] = useState("");
  const [players, setPlayers] = useState([]);
  const [playerInput, setPlayerInput] = useState("");
  const [screen, setScreen] = useState("setup");
  const [round, setRound] = useState(1);
  const [secretWord, setSecretWord] = useState("");
  const [imposterId, setImposterId] = useState(null);
  const [order, setOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completed, setCompleted] = useState([]);
  const [showImposter, setShowImposter] = useState(false);
  const [setupError, setSetupError] = useState("");
  const [addingPlayers, setAddingPlayers] = useState(false);

  const words = useMemo(() => parseWords(wordsText), [wordsText]);
  const currentPlayer = players.find((p) => p.id === order[turnIndex]);
  const isCurrentImposter = currentPlayer?.id === imposterId;

  const addPlayer = () => {
    const name = playerInput.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      setSetupError("That player name has already been added.");
      return;
    }
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name }]);
    setPlayerInput("");
    setSetupError("");
  };

  const removePlayer = (id) => setPlayers((prev) => prev.filter((p) => p.id !== id));

  const beginRound = (nextRound = false) => {
    if (words.length < 1) {
      setSetupError("Add at least one word to continue.");
      return;
    }
    if (players.length < 3) {
      setSetupError("A minimum of 3 players is required.");
      return;
    }
    const chosenWord = words[Math.floor(Math.random() * words.length)];
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    const selectedImposter = players[Math.floor(Math.random() * players.length)];
    setSecretWord(chosenWord);
    setImposterId(selectedImposter.id);
    setOrder(shuffled.map((p) => p.id));
    setTurnIndex(0);
    setRevealed(false);
    setCompleted([]);
    setShowImposter(false);
    if (nextRound) setRound((r) => r + 1);
    setAddingPlayers(false);
    setScreen("pass");
  };

  const finishTurn = () => {
    setCompleted((prev) => [...prev, currentPlayer.id]);
    setRevealed(false);
    if (turnIndex + 1 < order.length) {
      setTurnIndex((i) => i + 1);
    } else {
      setScreen("discussion");
    }
  };

  const resetGame = () => {
    setWordsText("");
    setPlayers([]);
    setPlayerInput("");
    setRound(1);
    setSecretWord("");
    setImposterId(null);
    setOrder([]);
    setTurnIndex(0);
    setRevealed(false);
    setCompleted([]);
    setShowImposter(false);
    setSetupError("");
    setAddingPlayers(false);
    setScreen("setup");
  };

  const openAddPlayers = () => {
    setAddingPlayers(true);
    setPlayerInput("");
    setSetupError("");
    setScreen("setup");
  };

  const startHold = () => setRevealed(true);
  const endHold = () => setRevealed(false);

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => screen === "setup" ? resetGame() : undefined} aria-label="Imposter home">
          <span className="brand-mark"><Gamepad2 size={19} /></span>
          <span>IMPOSTER<span className="brand-dot">.</span></span>
        </button>
        <div className="top-meta"><span className="live-dot" /> PASS & PLAY</div>
      </header>

      <div className="main-content">
        {screen === "setup" && (
          <section className="setup-screen">
            <div className="eyebrow"><Sparkles size={14} /> THE ROOM ISN'T SAFE</div>
            <h1>Trust no one.<br /><span>Find the imposter.</span></h1>
            <p className="intro">One phone. A few friends. One person with no idea what the word is.</p>

            <div className="setup-grid">
              <section className="panel">
                <div className="section-heading">
                  <div className="section-icon gold"><Volume2 size={18} /></div>
                  <div><h2>Secret word pool</h2><p>Add words separated by commas</p></div>
                </div>
                <textarea
                  className="word-input"
                  value={wordsText}
                  onChange={(e) => setWordsText(e.target.value)}
                  placeholder="Pizza, Moon, Cricket, Airport..."
                  rows={4}
                  disabled={addingPlayers}
                />
                <div className="field-footer">
                  <span>{words.length} {words.length === 1 ? "word" : "words"} added</span>
                  {addingPlayers && <span className="locked-note">Word pool locked for this setup</span>}
                </div>
                {words.length > 0 && <div className="word-chips">{words.slice(0, 8).map((word) => <span key={word}>{word}</span>)}{words.length > 8 && <span>+{words.length - 8} more</span>}</div>}
              </section>

              <section className="panel">
                <div className="section-heading">
                  <div className="section-icon green"><Users size={18} /></div>
                  <div><h2>Players</h2><p>At least 3 players to start</p></div>
                  <span className="count-pill">{players.length}</span>
                </div>
                <div className="add-player-row">
                  <input
                    value={playerInput}
                    onChange={(e) => setPlayerInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addPlayer()}
                    placeholder="Enter player name"
                    maxLength={24}
                  />
                  <button className="icon-button add-button" onClick={addPlayer} aria-label="Add player"><Plus size={19} /></button>
                </div>
                <div className="player-list">
                  {players.length === 0 ? <div className="empty-players"><Users size={23} /><span>Your crew will appear here</span></div> :
                    players.map((player, index) => (
                      <div className="player-row" key={player.id}>
                        <span className="player-number">{String(index + 1).padStart(2, "0")}</span>
                        <span className="player-name">{player.name}</span>
                        <button className="remove-player" onClick={() => removePlayer(player.id)} aria-label={`Remove ${player.name}`}>×</button>
                      </div>
                    ))}
                </div>
              </section>
            </div>

            {setupError && <div className="error-message"><ShieldAlert size={16} />{setupError}</div>}
            <div className="setup-bottom">
              <div className="rule-note"><ShieldAlert size={16} /><span><strong>Game rule:</strong> One random imposter. Everyone else gets the same word.</span></div>
              <button className="primary-button start-button" onClick={() => beginRound(addingPlayers)}>
                {addingPlayers ? "Start next round" : "Start game"} <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {screen === "pass" && currentPlayer && (
          <section className="play-screen">
            <div className="round-label">ROUND {String(round).padStart(2, "0")} <span>•</span> SECRET PASS</div>
            <div className="progress-wrap">
              <div className="progress-copy"><span>PLAYER {turnIndex + 1} OF {players.length}</span><span>{completed.length} / {players.length} COMPLETED</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(completed.length / players.length) * 100}%` }} /></div>
            </div>
            <div className="pass-card">
              <div className="pass-card-top"><span className="tiny-lock">● PRIVATE TURN</span><span className="card-index">0{turnIndex + 1}</span></div>
              <div className="player-avatar">{currentPlayer.name.slice(0, 1).toUpperCase()}</div>
              <p className="pass-caption">PASS THE PHONE TO</p>
              <h1 className="current-player">{currentPlayer.name}</h1>
              <p className="instruction">Make sure nobody else is looking.</p>
              <button
                className={`reveal-card ${revealed ? "is-revealed" : ""}`}
                onPointerDown={startHold}
                onPointerUp={endHold}
                onPointerLeave={endHold}
                onPointerCancel={endHold}
                onContextMenu={(e) => e.preventDefault()}
                aria-label="Hold to reveal your secret"
              >
                {revealed ? (
                  isCurrentImposter ? <><ShieldAlert size={34} /><span className="secret-danger">YOU ARE THE IMPOSTER</span><small>You have no secret word. Blend in.</small></> :
                    <><Eye size={30} /><span className="secret-word">{secretWord}</span><small>Remember it. Don't say it out loud.</small></>
                ) : (
                  <><EyeOff size={31} /><span>HOLD TO REVEAL</span><small>Release to hide your secret</small></>
                )}
              </button>
              <div className="privacy-hint"><span /> Your secret disappears when you release</div>
            </div>
            <button className="primary-button continue-button" disabled={revealed} onClick={finishTurn}>
              {turnIndex + 1 === players.length ? "Finish and start discussion" : "I've seen my word"} <ChevronRight size={18} />
            </button>
            <p className="bottom-whisper">Keep your screen private. Pass it only when you're ready.</p>
          </section>
        )}

        {screen === "discussion" && (
          <section className="result-screen">
            <div className="success-orb"><Check size={29} /></div>
            <div className="eyebrow"><span className="live-dot green-dot" /> ALL PLAYERS READY</div>
            <h1>Eyes up.<br /><span>Discussion starts now.</span></h1>
            <p className="intro">Everyone has seen their secret. Talk it out, give clues, and figure out who's bluffing.</p>
            <div className="discussion-panel">
              <div className="discussion-icon"><Users size={23} /></div>
              <div><strong>{players.length} players are in</strong><p>Round {round} · One imposter is hiding in plain sight</p></div>
            </div>
            {!showImposter ? (
              <button className="danger-button" onClick={() => setShowImposter(true)}><Eye size={19} /> Reveal the imposter</button>
            ) : (
              <div className="imposter-reveal">
                <div className="reveal-stamp"><ShieldAlert size={20} /> IMPOSTER EXPOSED</div>
                <p>The imposter was</p>
                <h2>{players.find((p) => p.id === imposterId)?.name}</h2>
                <div className="reveal-word">The secret word was <strong>{secretWord}</strong></div>
              </div>
            )}
            <div className="ending-actions">
              <button className="primary-button" onClick={resetGame}><RotateCcw size={17} /> New game</button>
              <button className="secondary-button" onClick={() => beginRound(true)}><ArrowRight size={17} /> Next round</button>
              <button className="secondary-button full-button" onClick={openAddPlayers}><UserPlus size={17} /> Add new players</button>
            </div>
          </section>
        )}
      </div>
      <footer className="footer"><span>MADE FOR GAME NIGHT</span><span>NO TRUST. JUST VIBES. <span className="footer-star">✳</span></span></footer>
    </main>
  );
}

export default App;
