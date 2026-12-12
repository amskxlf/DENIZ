import { useEffect, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Board, type MarkedMove } from '../components/Board';
import { findMateInOne, legalTargets, tryMove } from '../lib/chessHelpers';
import { pickMove } from '../lib/engine';
import { LESSONS, type Lesson, type LessonStep } from '../lessons/lessons';
import type { Progress } from '../lib/progress';

type Feedback = { tone: 'good' | 'warn' | 'info'; text: string };

function StepBoard({
  step,
  onSolved,
  onNext,
  nextLabel,
}: {
  step: LessonStep;
  onSolved: () => void;
  onNext: () => void;
  nextLabel: string;
}) {
  const [fen, setFen] = useState(step.fen);
  const [selected, setSelected] = useState<string | null>(null);
  const [lastMove, setLastMove] = useState<MarkedMove | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hint, setHint] = useState<MarkedMove | null>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const targets = selected ? legalTargets(fen, selected) : [];

  const play = (from: string, to: string) => {
    const result = tryMove(fen, from, to);
    setSelected(null);
    if (!result) return;

    const { game, move } = result;
    setFen(game.fen());
    setLastMove({ from, to });

    const goal = step.goal;
    const done =
      goal.type === 'anyMove'
        ? true
        : goal.type === 'moveTo'
          ? move.from === goal.from && move.to === goal.to
          : goal.type === 'checkmate'
            ? game.isCheckmate()
            : !game.isCheck();

    if (done) {
      setSolved(true);
      setHint(null);
      setFeedback({ tone: 'good', text: step.success });
      onSolved();
      return;
    }

    const text =
      goal.type === 'moveTo'
        ? 'That is not the move this lesson practises. Take it back and try again.'
        : goal.type === 'checkmate'
          ? game.isCheck()
            ? 'That is check, but the king still has a way out. Look for a move that removes every escape.'
            : 'Not mate yet — the black king still has a safe square.'
          : 'You are still in check. Move the king to a square the attacker cannot reach.';
    setFeedback({ tone: 'warn', text });
    resetTimer.current = window.setTimeout(() => {
      setFen(step.fen);
      setLastMove(null);
    }, 950);
  };

  const onSquare = (square: string) => {
    if (solved) return;
    if (selected && targets.includes(square)) {
      play(selected, square);
      return;
    }
    const game = new Chess(fen);
    const piece = game.get(square as Square);
    setSelected(piece && piece.color === game.turn() ? square : null);
  };

  const revealHint = () => {
    const goal = step.goal;
    let move: MarkedMove | null = null;
    if (goal.type === 'moveTo') move = { from: goal.from, to: goal.to };
    else if (goal.type === 'checkmate') {
      const found = findMateInOne(fen);
      if (found) move = { from: found.from, to: found.to };
    } else {
      const found = pickMove(fen, 'steady');
      if (found) move = { from: found.from, to: found.to };
    }
    if (move) setHint(move);
    setFeedback({ tone: 'info', text: step.hint ?? 'Look at the highlighted squares.' });
  };

  return (
    <>
      <Board
        fen={fen}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        hint={hint}
        onSquare={onSquare}
      />
      <div className="card">
        <p className="instruction">{step.text}</p>
        {feedback && <div className={`note ${feedback.tone}`}>{feedback.text}</div>}
        <div className="btn-row">
          {!solved && (
            <button type="button" className="btn" onClick={revealHint}>
              Show me
            </button>
          )}
          {solved && (
            <button type="button" className="btn primary" onClick={onNext}>
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export function LessonPlayer({
  lesson,
  startStep,
  onStepComplete,
  onExit,
}: {
  lesson: Lesson;
  startStep: number;
  onStepComplete: (stepIndex: number) => void;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(() => Math.min(Math.max(startStep, 0), lesson.steps.length - 1));
  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;

  return (
    <div className="stack">
      <div className="player-head">
        <button type="button" className="btn ghost" onClick={onExit}>
          ← Lessons
        </button>
        <div className="player-meta">
          <span className="player-title">{lesson.title}</span>
          <span className="dots">
            {lesson.steps.map((item, i) => (
              <span
                key={item.id}
                className={`dot${i < index ? ' done' : ''}${i === index ? ' active' : ''}`}
              />
            ))}
          </span>
        </div>
      </div>
      <StepBoard
        key={step.id}
        step={step}
        onSolved={() => onStepComplete(index)}
        nextLabel={isLast ? 'Finish lesson' : 'Next step →'}
        onNext={() => (isLast ? onExit() : setIndex(index + 1))}
      />
    </div>
  );
}

export function LearnScreen({
  progress,
  onStepComplete,
}: {
  progress: Progress;
  onStepComplete: (lessonId: string, stepIndex: number) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const lesson = LESSONS.find((item) => item.id === openId);

  if (lesson) {
    return (
      <LessonPlayer
        lesson={lesson}
        startStep={progress.lessons[lesson.id] ?? 0}
        onStepComplete={(stepIndex) => onStepComplete(lesson.id, stepIndex)}
        onExit={() => setOpenId(null)}
      />
    );
  }

  return (
    <div className="stack">
      <header className="section-head">
        <h2>Start here</h2>
        <p>Short lessons on a real board. Tap a piece, then tap a highlighted square.</p>
      </header>
      {LESSONS.map((item, i) => {
        const done = Math.min(progress.lessons[item.id] ?? 0, item.steps.length);
        const finished = done >= item.steps.length;
        return (
          <button key={item.id} type="button" className="lesson-row" onClick={() => setOpenId(item.id)}>
            <span className={`lesson-index${finished ? ' done' : ''}`}>{finished ? '✓' : i + 1}</span>
            <span className="lesson-text">
              <span className="lesson-title">{item.title}</span>
              <span className="lesson-sub">{item.subtitle}</span>
            </span>
            <span className="lesson-progress">
              {done}/{item.steps.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}
