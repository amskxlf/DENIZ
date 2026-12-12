import { useEffect, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Board, type MarkedMove } from '../components/Board';
import { legalTargets, tryMove } from '../lib/chessHelpers';
import { PUZZLES, type Puzzle } from '../puzzles/puzzles';
import type { Progress } from '../lib/progress';

type Feedback = { tone: 'good' | 'warn' | 'info'; text: string };

function PuzzlePlayer({
  puzzle,
  onSolved,
  onExit,
}: {
  puzzle: Puzzle;
  onSolved: () => void;
  onExit: () => void;
}) {
  const [fen, setFen] = useState(puzzle.fen);
  const [ply, setPly] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [lastMove, setLastMove] = useState<MarkedMove | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>({ tone: 'info', text: 'White to move. Find the best move.' });
  const [hint, setHint] = useState<MarkedMove | null>(null);
  const [wrong, setWrong] = useState(0);
  const [busy, setBusy] = useState(false);
  const replyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    },
    [],
  );

  const targets = selected ? legalTargets(fen, selected) : [];

  const showSolutionMove = () => {
    const game = new Chess(fen);
    try {
      const move = game.move(puzzle.solution[ply]);
      if (move) setHint({ from: move.from, to: move.to });
    } catch {
      setHint(null);
    }
  };

  const play = (from: string, to: string) => {
    const result = tryMove(fen, from, to);
    setSelected(null);
    if (!result) return;

    if (result.move.san !== puzzle.solution[ply]) {
      const nextWrong = wrong + 1;
      setWrong(nextWrong);
      setFeedback({
        tone: 'warn',
        text: nextWrong >= 2 ? `Not that one. ${puzzle.hint}` : 'Not the best move — take it back and look again.',
      });
      if (nextWrong >= 2) showSolutionMove();
      return;
    }

    setFen(result.game.fen());
    setLastMove({ from, to });
    setHint(null);

    const nextPly = ply + 1;
    if (nextPly >= puzzle.solution.length) {
      setSolved(true);
      setFeedback({ tone: 'good', text: 'Solved! Read the idea once more before you move on.' });
      onSolved();
      return;
    }

    setBusy(true);
    setFeedback({ tone: 'info', text: 'Good move — keep going.' });
    const reply = puzzle.solution[nextPly];
    const afterPlayer = result.game.fen();
    replyTimer.current = window.setTimeout(() => {
      const game = new Chess(afterPlayer);
      const played = game.move(reply);
      setFen(game.fen());
      setLastMove(played ? { from: played.from, to: played.to } : null);
      setPly(nextPly + 1);
      setBusy(false);
    }, 650);
  };

  const onSquare = (square: string) => {
    if (solved || busy) return;
    if (selected && targets.includes(square)) {
      play(selected, square);
      return;
    }
    const game = new Chess(fen);
    const piece = game.get(square as Square);
    setSelected(piece && piece.color === 'w' ? square : null);
  };

  return (
    <div className="stack">
      <div className="player-head">
        <button type="button" className="btn ghost" onClick={onExit}>
          ← Puzzles
        </button>
        <div className="player-meta">
          <span className="player-title">{puzzle.title}</span>
          <span className="player-sub">{puzzle.theme}</span>
        </div>
      </div>
      <Board
        fen={fen}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        hint={hint}
        onSquare={onSquare}
      />
      <div className="card">
        <div className={`note ${feedback.tone}`}>{feedback.text}</div>
        <div className="btn-row">
          {!solved && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                showSolutionMove();
                setFeedback({ tone: 'info', text: puzzle.hint });
              }}
            >
              Hint
            </button>
          )}
          {solved && (
            <button type="button" className="btn primary" onClick={onExit}>
              Next puzzle
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PuzzlesScreen({
  progress,
  onSolve,
}: {
  progress: Progress;
  onSolve: (puzzleId: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIndex = PUZZLES.findIndex((puzzle) => puzzle.id === openId);
  const puzzle = openIndex >= 0 ? PUZZLES[openIndex] : null;
  const solvedCount = PUZZLES.filter((item) => progress.puzzles[item.id]).length;

  if (puzzle) {
    return (
      <PuzzlePlayer
        puzzle={puzzle}
        onSolved={() => onSolve(puzzle.id)}
        onExit={() => {
          const next = PUZZLES[openIndex + 1];
          setOpenId(next ? next.id : null);
        }}
      />
    );
  }

  return (
    <div className="stack">
      <header className="section-head">
        <h2>Puzzles &amp; drills</h2>
        <p>
          Short tactical exercises. {solvedCount} of {PUZZLES.length} solved.
        </p>
      </header>
      <div className="puzzle-grid">
        {PUZZLES.map((item, i) => {
          const done = Boolean(progress.puzzles[item.id]);
          return (
            <button key={item.id} type="button" className={`puzzle-card${done ? ' done' : ''}`} onClick={() => setOpenId(item.id)}>
              <span className="puzzle-number">{done ? '✓' : i + 1}</span>
              <span className="puzzle-title">{item.title}</span>
              <span className="puzzle-theme">{item.theme}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
