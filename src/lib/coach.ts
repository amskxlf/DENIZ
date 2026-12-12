import type { Chess, Move } from 'chess.js';
import { PIECE_NAMES, threatsAgainst, type Color } from './chessHelpers';

export type CoachNote = { tone: 'good' | 'warn' | 'info'; text: string };

/**
 * Beginner-oriented commentary on a move that was just played.
 * Uses plain ideas (checks, captures, undefended pieces) rather than deep evaluation.
 */
export function reviewMove(prevFen: string, game: Chess, move: Move, playerColor: Color): CoachNote[] {
  const notes: CoachNote[] = [];
  const byPlayer = move.color === playerColor;

  if (game.isCheckmate()) {
    notes.push(
      byPlayer
        ? { tone: 'good', text: 'Checkmate! The king has no escape — that is how you win a game.' }
        : { tone: 'warn', text: 'Checkmate — the coach got you this time. Keep your king protected and watch for attacks.' },
    );
    return notes;
  }

  if (move.captured) {
    notes.push({
      tone: byPlayer ? 'good' : 'warn',
      text: byPlayer
        ? `You won a ${PIECE_NAMES[move.captured]} on ${move.to}.`
        : `The coach took your ${PIECE_NAMES[move.captured]} on ${move.to}.`,
    });
  }

  if (game.isCheck()) {
    notes.push(
      byPlayer
        ? { tone: 'good', text: 'Check! The king is attacked and must respond.' }
        : { tone: 'warn', text: "You're in check — move the king, block the attack, or capture the attacker." },
    );
  }

  const before = new Set(threatsAgainst(prevFen, playerColor).map((threat) => threat.square));
  const fresh = threatsAgainst(game.fen(), playerColor).filter((threat) => !before.has(threat.square));

  for (const threat of fresh.slice(0, 2)) {
    notes.push({
      tone: 'warn',
      text: `Careful: your ${PIECE_NAMES[threat.piece]} on ${threat.square} can be taken by their ${PIECE_NAMES[threat.attackerPiece]}${threat.defended ? '' : ' and nothing defends it'}.`,
    });
  }

  if (notes.length === 0 && !byPlayer) {
    notes.push({
      tone: 'info',
      text: 'Nothing of yours is attacked. Look for a check, a capture, or a piece you can move to a better square.',
    });
  }

  return notes;
}
