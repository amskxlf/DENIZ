import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Board, type MarkedMove } from '../components/Board';
import { legalTargets, threatsAgainst, tryMove, type Color } from '../lib/chessHelpers';
import { DIFFICULTY_LABELS, pickMove, type Difficulty } from '../lib/engine';
import { reviewMove, type CoachNote } from '../lib/coach';

export function PlayScreen({ onGameEnd }: { onGameEnd: (won: boolean) => void }) {
  const [difficulty, setDifficulty] = useState<Difficulty>('steady');
  const [playerColor, setPlayerColor] = useState<Color>('w');
  const [fen, setFen] = useState(() => new Chess().fen());
  const [history, setHistory] = useState<{ fen: string; lastMove: MarkedMove | null }[]>([]);
  const [lastMove, setLastMove] = useState<MarkedMove | null>(null);
  const [notes, setNotes] = useState<CoachNote[]>([
    {
      tone: 'info',
      text: "I'm your coach. Tap a piece, then tap a highlighted square. After every move I'll tell you if something of yours can be captured.",
    },
  ]);
  const [selected, setSelected] = useState<string | null>(null);
  const [hint, setHint] = useState<MarkedMove | null>(null);
  const [showThreats, setShowThreats] = useState(false);
  const [thinking, setThinking] = useState(false);
  const recorded = useRef(false);

  const game = useMemo(() => new Chess(fen), [fen]);
  const over = game.isGameOver();
  const targets = selected ? legalTargets(fen, selected) : [];
  const threats = showThreats ? threatsAgainst(fen, playerColor).map((threat) => threat.square) : [];
  const checkSquare = game.isCheck() ? kingOf(game, game.turn()) : null;

  useEffect(() => {
    if (over || game.turn() === playerColor) {
      setThinking(false);
      return;
    }
    setThinking(true);
    const timer = window.setTimeout(() => {
      const move = pickMove(fen, difficulty);
      setThinking(false);
      if (!move) return;
      const next = new Chess(fen);
      const played = next.move({ from: move.from, to: move.to, promotion: 'q' });
      setFen(next.fen());
      setLastMove({ from: played.from, to: played.to });
      setHistory((current) => [...current, { fen: next.fen(), lastMove: { from: played.from, to: played.to } }]);
      setNotes((current) => [...current, ...reviewMove(fen, next, played, playerColor)].slice(-14));
    }, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, playerColor, difficulty]);

  useEffect(() => {
    if (!over || recorded.current) return;
    recorded.current = true;
    const position = new Chess(fen);
    const playerWon = position.isCheckmate() && position.turn() !== playerColor;
    onGameEnd(playerWon);
    const text = position.isCheckmate()
      ? playerWon
        ? 'Checkmate — you win! Look back at how you trapped the king.'
        : 'Checkmate — I win this one. Start a new game and keep your king safer.'
      : position.isStalemate()
        ? 'Stalemate — the king has no legal move but is not in check. That is a draw.'
        : 'Draw — the game is over.';
    const resultNote: CoachNote = { tone: playerWon ? 'good' : 'warn', text };
    setNotes((current) => [...current, resultNote].slice(-14));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const playMove = (from: string, to: string) => {
    const result = tryMove(fen, from, to);
    setSelected(null);
    if (!result) return;
    const { game: next, move } = result;
    setFen(next.fen());
    setLastMove({ from, to });
    setHistory((current) => [...current, { fen: next.fen(), lastMove: { from, to } }]);
    setNotes((current) => [...current, ...reviewMove(fen, next, move, playerColor)].slice(-14));
    setHint(null);
  };

  const onSquare = (square: string) => {
    if (over || thinking || game.turn() !== playerColor) return;
    if (selected && selected !== square && targets.includes(square)) {
      playMove(selected, square);
      return;
    }
    const piece = game.get(square as Square);
    setSelected(piece && piece.color === playerColor ? square : null);
    if (piece && piece.color === playerColor) setHint(null);
  };

  const giveHint = () => {
    const move = pickMove(fen, 'steady');
    if (!move) return;
    setHint({ from: move.from, to: move.to });
    setNotes((current) =>
      [
        ...current,
        { tone: 'info' as const, text: `Try ${move.san}: tap ${move.from}, then ${move.to}.` },
      ].slice(-14),
    );
  };

  const undo = () => {
    if (history.length === 0) return;
    const entries = [...history];
    while (entries.length > 0 && new Chess(entries[entries.length - 1].fen).turn() !== playerColor) {
      entries.pop();
    }
    if (entries.length > 0) entries.pop();
    const previous = entries[entries.length - 1] ?? null;
    setHistory(entries);
    setFen(previous ? previous.fen : new Chess().fen());
    setLastMove(previous ? previous.lastMove : null);
    setSelected(null);
    setHint(null);
    setNotes((current) =>
      [...current, { tone: 'info' as const, text: 'Move taken back — try something else.' }].slice(-14),
    );
  };

  const newGame = (color: Color) => {
    recorded.current = false;
    setPlayerColor(color);
    setFen(new Chess().fen());
    setHistory([]);
    setLastMove(null);
    setSelected(null);
    setHint(null);
    setThinking(false);
    setShowThreats(false);
    setNotes([
      {
        tone: 'info' as const,
        text: `New game — you are ${color === 'w' ? 'White' : 'Black'}. I'll point out any piece you leave undefended.`,
      },
    ]);
  };

  const status = over
    ? game.isCheckmate()
      ? game.turn() === playerColor
        ? 'Checkmate — the coach wins'
        : 'Checkmate — you win!'
      : 'Draw — the game is over'
    : thinking
      ? 'Coach is thinking…'
      : game.isCheck()
        ? 'You are in check!'
        : 'Your move';

  return (
    <div className="stack">
      <div className="card coach-head">
        <div className="coach-id">
          <span className="coach-avatar">♞</span>
          <div>
            <div className="coach-name">Coach</div>
            <div className="status">{status}</div>
          </div>
        </div>
        <div className="coach-controls">
          <label className="field">
            <span>Bot</span>
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
              {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>You</span>
            <select value={playerColor} onChange={(event) => newGame(event.target.value as Color)}>
              <option value="w">White</option>
              <option value="b">Black</option>
            </select>
          </label>
        </div>
      </div>

      <Board
        fen={fen}
        orientation={playerColor}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        hint={hint}
        checkSquare={checkSquare}
        threats={threats}
        onSquare={onSquare}
      />

      <div className="btn-row">
        <button type="button" className="btn" onClick={giveHint} disabled={over || thinking || game.turn() !== playerColor}>
          Hint
        </button>
        <button type="button" className="btn" onClick={undo} disabled={history.length === 0}>
          Undo
        </button>
        <button
          type="button"
          className={`btn${showThreats ? ' primary' : ''}`}
          onClick={() => setShowThreats(!showThreats)}
        >
          {showThreats ? 'Hide threats' : 'Show threats'}
        </button>
        <button type="button" className="btn" onClick={() => newGame(playerColor)}>
          New game
        </button>
      </div>

      <div className="card">
        <div className="card-title">Coach notes</div>
        <div className="feed">
          {notes.map((note, index) => (
            <div key={`${index}-${note.text}`} className={`note ${note.tone}`}>
              {note.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function kingOf(game: Chess, color: Color): string | null {
  for (const row of game.board()) {
    for (const square of row) {
      if (square && square.type === 'k' && square.color === color) return square.square;
    }
  }
  return null;
}
