import { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Board, type MarkedMove } from '../components/Board';
import { legalTargets, tryMove, type Color } from '../lib/chessHelpers';

type Entry = { fen: string; lastMove: MarkedMove | null; san: string; color: Color };

export function FriendScreen() {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [lastMove, setLastMove] = useState<MarkedMove | null>(null);
  const [flipped, setFlipped] = useState(false);

  const game = useMemo(() => new Chess(fen), [fen]);
  const over = game.isGameOver();
  const turn = game.turn();
  const targets = selected ? legalTargets(fen, selected) : [];
  const checkSquare = game.isCheck() ? kingOf(game, turn) : null;

  const status = game.isCheckmate()
    ? `${turn === 'w' ? 'Black' : 'White'} wins by checkmate`
    : game.isStalemate()
      ? 'Stalemate — draw'
      : game.isDraw()
        ? 'Draw'
        : `${turn === 'w' ? 'White' : 'Black'} to move${game.isCheck() ? ' — in check!' : ''}`;

  const onSquare = (square: string) => {
    if (over) return;
    if (selected && selected !== square && targets.includes(square)) {
      const result = tryMove(fen, selected, square);
      setSelected(null);
      if (!result) return;
      setFen(result.game.fen());
      setLastMove({ from: selected, to: square });
      setEntries((current) => [
        ...current,
        { fen: result.game.fen(), lastMove: { from: selected, to: square }, san: result.move.san, color: result.move.color as Color },
      ]);
      return;
    }
    const piece = game.get(square as Square);
    setSelected(piece && piece.color === turn ? square : null);
  };

  const undo = () => {
    if (entries.length === 0) return;
    const rest = entries.slice(0, -1);
    const previous = rest[rest.length - 1] ?? null;
    setEntries(rest);
    setFen(previous ? previous.fen : new Chess().fen());
    setLastMove(previous ? previous.lastMove : null);
    setSelected(null);
  };

  const newGame = () => {
    setFen(new Chess().fen());
    setEntries([]);
    setLastMove(null);
    setSelected(null);
  };

  const rows: { number: number; white?: string; black?: string }[] = [];
  for (let i = 0; i < entries.length; i += 2) {
    rows.push({ number: i / 2 + 1, white: entries[i]?.san, black: entries[i + 1]?.san });
  }

  return (
    <div className="stack">
      <div className="card coach-head">
        <div className="coach-id">
          <span className="coach-avatar">♜</span>
          <div>
            <div className="coach-name">Two players</div>
            <div className="status">{status}</div>
          </div>
        </div>
        <div className="coach-controls">
          <button type="button" className="btn" onClick={() => setFlipped(!flipped)}>
            Flip board
          </button>
          <button type="button" className="btn" onClick={undo} disabled={entries.length === 0}>
            Undo
          </button>
          <button type="button" className="btn primary" onClick={newGame}>
            New game
          </button>
        </div>
      </div>

      <Board
        fen={fen}
        orientation={flipped ? 'b' : 'w'}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        checkSquare={checkSquare}
        onSquare={onSquare}
      />

      <div className="card">
        <div className="card-title">Moves</div>
        {rows.length === 0 ? (
          <p className="muted">White starts. Pass the device back and forth — every move is recorded here.</p>
        ) : (
          <ol className="moves">
            {rows.map((row) => (
              <li key={row.number}>
                <span className="move-number">{row.number}.</span>
                <span className="move-san">{row.white ?? ''}</span>
                <span className="move-san">{row.black ?? ''}</span>
              </li>
            ))}
          </ol>
        )}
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
