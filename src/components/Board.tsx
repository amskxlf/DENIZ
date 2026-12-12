import { useMemo } from 'react';
import { FILES, GLYPHS, piecesFromFen, type Color } from '../lib/chessHelpers';

export type MarkedMove = { from: string; to: string };

type Props = {
  fen: string;
  orientation?: Color;
  selected?: string | null;
  targets?: string[];
  lastMove?: MarkedMove | null;
  hint?: MarkedMove | null;
  checkSquare?: string | null;
  threats?: string[];
  disabled?: boolean;
  onSquare: (square: string) => void;
};

const RANKS_TOP_DOWN = ['8', '7', '6', '5', '4', '3', '2', '1'];
const RANKS_BOTTOM_UP = ['1', '2', '3', '4', '5', '6', '7', '8'];

export function Board({
  fen,
  orientation = 'w',
  selected,
  targets = [],
  lastMove,
  hint,
  checkSquare,
  threats = [],
  disabled,
  onSquare,
}: Props) {
  const pieces = useMemo(() => {
    const map = new Map<string, { type: string; color: Color }>();
    for (const piece of piecesFromFen(fen)) map.set(piece.square, { type: piece.type, color: piece.color });
    return map;
  }, [fen]);

  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse();
  const ranks = orientation === 'w' ? RANKS_TOP_DOWN : RANKS_BOTTOM_UP;
  const targetSet = new Set(targets);
  const threatSet = new Set(threats);

  return (
    <div className="board" role="grid" aria-label="Chess board">
      {ranks.map((rank) =>
        files.map((file) => {
          const square = `${file}${rank}`;
          const piece = pieces.get(square);
          const light = (FILES.indexOf(file as (typeof FILES)[number]) + Number(rank)) % 2 === 0;
          const classes = ['square', light ? 'light' : 'dark'];

          if (selected === square) classes.push('selected');
          if (lastMove && (lastMove.from === square || lastMove.to === square)) classes.push('last');
          if (hint && (hint.from === square || hint.to === square)) classes.push('hint');
          if (checkSquare === square) classes.push('check');
          if (threatSet.has(square)) classes.push('threat');
          if (targetSet.has(square)) classes.push(piece ? 'capture' : 'dot');

          const showFile = orientation === 'w' ? rank === '1' : rank === '8';
          const showRank = orientation === 'w' ? file === 'a' : file === 'h';

          return (
            <button
              key={square}
              type="button"
              className={classes.join(' ')}
              disabled={disabled}
              onClick={() => onSquare(square)}
              aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`}
            >
              {piece && <span className={`piece ${piece.color}`}>{GLYPHS[piece.type]}</span>}
              {showFile && <span className="coord file">{file}</span>}
              {showRank && <span className="coord rank">{rank}</span>}
            </button>
          );
        }),
      )}
    </div>
  );
}
