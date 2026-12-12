import { Chess, type Move, type Square } from 'chess.js';

export type Color = 'w' | 'b';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export const PIECE_NAMES: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

export const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const GLYPHS: Record<string, string> = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
  k: '♚',
};

export type BoardPiece = { square: string; type: string; color: Color };

export function piecesFromFen(fen: string): BoardPiece[] {
  const game = new Chess(fen);
  const pieces: BoardPiece[] = [];
  for (const row of game.board()) {
    for (const square of row) {
      if (square) pieces.push({ square: square.square, type: square.type, color: square.color as Color });
    }
  }
  return pieces;
}

export function legalTargets(fen: string, square: string): string[] {
  const game = new Chess(fen);
  return game.moves({ square: square as Square, verbose: true }).map((move) => move.to);
}

export function tryMove(fen: string, from: string, to: string): { game: Chess; move: Move } | null {
  const game = new Chess(fen);
  try {
    const move = game.move({ from, to, promotion: 'q' });
    return move ? { game, move } : null;
  } catch {
    return null;
  }
}

export function kingSquare(game: Chess, color: Color): string | null {
  for (const row of game.board()) {
    for (const square of row) {
      if (square && square.type === 'k' && square.color === color) return square.square;
    }
  }
  return null;
}

/** Same position, but with the other side to move (used to test enemy captures). */
function withTurn(fen: string, color: Color): Chess {
  const parts = fen.split(' ');
  parts[1] = color;
  parts[3] = '-';
  return new Chess(parts.join(' '));
}

export type Threat = {
  square: string;
  piece: string;
  attacker: string;
  attackerPiece: string;
  defended: boolean;
};

/** Pieces of `color` that the opponent can win: undefended, or attacked by something cheaper. */
export function threatsAgainst(fen: string, color: Color): Threat[] {
  const enemy: Color = color === 'w' ? 'b' : 'w';
  const position = new Chess(fen);
  const enemyMoves = withTurn(fen, enemy).moves({ verbose: true });
  const threats: Threat[] = [];

  for (const row of position.board()) {
    for (const square of row) {
      if (!square || square.color !== color || square.type === 'k') continue;
      const attackers = enemyMoves.filter((move) => move.to === square.square);
      if (attackers.length === 0) continue;

      const cheapest = attackers.reduce((a, b) =>
        PIECE_VALUES[a.piece] <= PIECE_VALUES[b.piece] ? a : b,
      );

      let defended = false;
      try {
        const after = new Chess(fen);
        after.move({ from: cheapest.from, to: cheapest.to, promotion: 'q' });
        defended = after.moves({ verbose: true }).some((move) => move.to === square.square);
      } catch {
        defended = true;
      }

      const winning = !defended || PIECE_VALUES[cheapest.piece] < PIECE_VALUES[square.type];
      if (!winning) continue;

      threats.push({
        square: square.square,
        piece: square.type,
        attacker: cheapest.from,
        attackerPiece: cheapest.piece,
        defended,
      });
    }
  }
  return threats;
}

export function findMateInOne(fen: string): Move | null {
  const game = new Chess(fen);
  for (const move of game.moves({ verbose: true })) {
    game.move({ from: move.from, to: move.to, promotion: 'q' });
    const mate = game.isCheckmate();
    game.undo();
    if (mate) return move;
  }
  return null;
}

export function squareName(fileIndex: number, rankIndex: number): string {
  return FILES[fileIndex] + String(rankIndex + 1);
}
