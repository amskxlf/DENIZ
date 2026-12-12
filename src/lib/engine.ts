import { Chess, type Move } from 'chess.js';

const VALUES: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

export type Difficulty = 'gentle' | 'steady' | 'tricky';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  gentle: 'Gentle',
  steady: 'Steady',
  tricky: 'Tricky',
};

function evaluate(game: Chess): number {
  let score = 0;
  for (const row of game.board()) {
    for (const square of row) {
      if (!square) continue;
      let value = VALUES[square.type];
      if (square.type === 'p' || square.type === 'n' || square.type === 'b') {
        const file = square.square.charCodeAt(0) - 97;
        const rank = Number(square.square[1]) - 1;
        const centerDistance = Math.abs(3.5 - file) + Math.abs(3.5 - rank);
        value += Math.round((7 - centerDistance) * 4);
      }
      score += square.color === 'w' ? value : -value;
    }
  }
  return score;
}

function evaluateForSideToMove(game: Chess): number {
  const score = evaluate(game);
  return game.turn() === 'w' ? score : -score;
}

function search(game: Chess, depth: number, alpha: number, beta: number): number {
  if (game.isCheckmate()) return -100000;
  if (game.isDraw() || game.isStalemate()) return 0;
  if (depth <= 0) return evaluateForSideToMove(game);

  const moves = game.moves({ verbose: true });
  moves.sort((a, b) => (b.captured ? VALUES[b.captured] : 0) - (a.captured ? VALUES[a.captured] : 0));

  let best = -Infinity;
  for (const move of moves) {
    game.move({ from: move.from, to: move.to, promotion: 'q' });
    const score = -search(game, depth - 1, -beta, -alpha);
    game.undo();
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** Picks a move for the side to move. Gentle is forgiving, tricky looks three plies ahead. */
export function pickMove(fen: string, difficulty: Difficulty): Move | null {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  if (difficulty === 'gentle' && Math.random() < 0.3) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = difficulty === 'gentle' ? 1 : difficulty === 'steady' ? 2 : 3;
  let bestScore = -Infinity;
  let bestMoves: Move[] = [];

  for (const move of moves) {
    game.move({ from: move.from, to: move.to, promotion: 'q' });
    const score = -search(game, depth - 1, -Infinity, Infinity) + Math.random() * 6;
    game.undo();
    if (score > bestScore + 1) {
      bestScore = score;
      bestMoves = [move];
    } else if (Math.abs(score - bestScore) <= 1) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? moves[0];
}
