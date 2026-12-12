export type Puzzle = {
  id: string;
  title: string;
  theme: string;
  fen: string;
  /** Moves from the starting position. Odd entries are the player's, even ones the scripted reply. */
  solution: string[];
  hint: string;
};

export const PUZZLES: Puzzle[] = [
  {
    id: 'back-rank',
    title: 'Back-rank mate',
    theme: 'Mate in 1',
    fen: '7k/6pp/8/8/8/8/6PP/R5K1 w - - 0 1',
    solution: ['Ra8#'],
    hint: 'The black king is trapped behind its own pawns. Use the 8th rank.',
  },
  {
    id: 'queen-back-rank',
    title: 'Queen on the back rank',
    theme: 'Mate in 1',
    fen: '6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1',
    solution: ['Qd8#'],
    hint: 'Which piece can reach the 8th rank in one move?',
  },
  {
    id: 'free-queen',
    title: 'Take the free queen',
    theme: 'Free piece',
    fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1',
    solution: ['Rxd5'],
    hint: 'Their queen is undefended. Is anything of yours attacking that square?',
  },
  {
    id: 'knight-fork',
    title: 'The knight fork',
    theme: 'Tactics',
    fen: 'q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    solution: ['Nc7+', 'Kd8', 'Nxa8'],
    hint: 'Find the square where the knight attacks the king and the queen at the same time.',
  },
  {
    id: 'knight-fork-rook',
    title: 'Fork the rook',
    theme: 'Tactics',
    fen: '3r3k/6p1/8/4N3/8/8/8/6K1 w - - 0 1',
    solution: ['Nf7+', 'Kg8', 'Nxd8'],
    hint: 'A check can be a fork too. Where does the knight hit the king and the rook?',
  },
  {
    id: 'ladder-mate',
    title: 'Ladder mate',
    theme: 'Mate in 1',
    fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1',
    solution: ['Rb8#'],
    hint: 'One rook already covers the 7th rank. Use the other one on the 8th.',
  },
];
