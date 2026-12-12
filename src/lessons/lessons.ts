export type LessonGoal =
  | { type: 'moveTo'; from: string; to: string }
  | { type: 'checkmate' }
  | { type: 'escapeCheck' }
  | { type: 'anyMove' };

export type LessonStep = {
  id: string;
  text: string;
  hint?: string;
  fen: string;
  goal: LessonGoal;
  success: string;
};

export type Lesson = {
  id: string;
  title: string;
  subtitle: string;
  steps: LessonStep[];
};

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const LESSONS: Lesson[] = [
  {
    id: 'board-and-pawns',
    title: 'The board and the pawns',
    subtitle: 'Squares, files, and how a pawn moves',
    steps: [
      {
        id: 'pawn-forward',
        text: 'This is the starting position — White moves first. Every square has a name: letters a–h across, numbers 1–8 up. The pawn in front of the king can jump two squares on its first move. Play e2 to e4.',
        hint: 'Tap the pawn on e2, then the square e4.',
        fen: START,
        goal: { type: 'moveTo', from: 'e2', to: 'e4' },
        success: 'That move is called e4 — the most popular first move in chess.',
      },
      {
        id: 'pawn-capture',
        text: 'Pawns move straight ahead but capture one square diagonally. Take the black pawn on d5 with your pawn.',
        hint: 'Tap your pawn on e4, then the black pawn on d5.',
        fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',
        goal: { type: 'moveTo', from: 'e4', to: 'd5' },
        success: 'Captured! Pawns are worth 1 point — the least valuable piece, but they decide many games.',
      },
    ],
  },
  {
    id: 'knight',
    title: 'The knight',
    subtitle: 'The L-shaped jumper',
    steps: [
      {
        id: 'knight-move',
        text: 'Knights move in an L: two squares one way, then one square sideways. They are the only pieces that jump over others. Move the knight from g1 to f3.',
        hint: 'Tap the knight on g1, then f3.',
        fen: '4k3/8/8/8/8/8/8/4K1N1 w - - 0 1',
        goal: { type: 'moveTo', from: 'g1', to: 'f3' },
        success: 'Well done — Nf3 is one of the best first moves for a knight.',
      },
      {
        id: 'knight-capture',
        text: 'Knights capture exactly the way they move. Take the pawn on d5.',
        hint: 'Tap the knight on c3, then the pawn on d5.',
        fen: '4k3/8/8/3p4/8/2N5/8/4K3 w - - 0 1',
        goal: { type: 'moveTo', from: 'c3', to: 'd5' },
        success: 'The knight is worth 3 points, and its jumping surprises beginners and masters alike.',
      },
    ],
  },
  {
    id: 'bishop-and-rook',
    title: 'Bishop and rook',
    subtitle: 'Diagonals and straight lines',
    steps: [
      {
        id: 'bishop-capture',
        text: 'Bishops slide diagonally as far as they like. Capture the pawn on h6.',
        hint: 'Tap the bishop on c1, then the pawn on h6.',
        fen: '4k3/7p/8/8/8/8/8/2B1K3 w - - 0 1',
        goal: { type: 'moveTo', from: 'c1', to: 'h6' },
        success: 'A bishop stays on one colour for the whole game — that is why you have two of them.',
      },
      {
        id: 'rook-capture',
        text: 'Rooks slide in straight lines along ranks and files. Capture the pawn on a7.',
        hint: 'Tap the rook on a1, then the pawn on a7.',
        fen: '4k3/p7/8/8/8/8/8/R3K3 w - - 0 1',
        goal: { type: 'moveTo', from: 'a1', to: 'a7' },
        success: 'Bishop 3 points, rook 5. Rooks love open files — they are the strongest pieces in the endgame.',
      },
    ],
  },
  {
    id: 'queen-and-king',
    title: 'Queen and king',
    subtitle: 'The strongest piece and the one you protect',
    steps: [
      {
        id: 'queen-capture',
        text: 'The queen moves like a rook and a bishop together — anywhere in a straight line. Capture the pawn on h5.',
        hint: 'Tap the queen on d1, then the pawn on h5.',
        fen: '4k3/8/8/7p/8/8/8/3QK3 w - - 0 1',
        goal: { type: 'moveTo', from: 'd1', to: 'h5' },
        success: 'Queens are worth 9 points — never give yours away for less.',
      },
      {
        id: 'king-move',
        text: 'The king moves one square in any direction. He is slow, but if he is trapped the game is over. Move the king one square forward.',
        hint: 'Tap the king on e1, then e2.',
        fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
        goal: { type: 'moveTo', from: 'e1', to: 'e2' },
        success: 'Kings can never stand next to each other — that would mean stepping into check.',
      },
    ],
  },
  {
    id: 'captures',
    title: 'Capturing and piece values',
    subtitle: 'Free pieces and good trades',
    steps: [
      {
        id: 'take-free-rook',
        text: 'Points help you decide what to trade: pawn 1, knight or bishop 3, rook 5, queen 9. Their rook is sitting in the open with nothing defending it. Take it.',
        hint: 'Tap your queen on d1, then the rook on d5.',
        fen: '4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1',
        goal: { type: 'moveTo', from: 'd1', to: 'd5' },
        success: 'Free piece taken! A piece that is attacked and undefended is called “hanging”.',
      },
      {
        id: 'take-free-queen',
        text: 'Same idea, bigger prize. Find the hanging queen and take it with your rook.',
        hint: 'Tap your rook on d1, then the queen on d5.',
        fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1',
        goal: { type: 'moveTo', from: 'd1', to: 'd5' },
        success: 'A whole queen, for free. Before every move, ask: “What can I capture, and what can be captured of mine?”',
      },
    ],
  },
  {
    id: 'check',
    title: 'Check',
    subtitle: 'Attacking the king, and escaping',
    steps: [
      {
        id: 'give-check',
        text: 'Check means the king is attacked. The attacked side must deal with it immediately. Give check with your queen on the 8th rank.',
        hint: 'Tap your queen on d1, then d8.',
        fen: '7k/6p1/8/8/8/8/8/3Q2K1 w - - 0 1',
        goal: { type: 'moveTo', from: 'd1', to: 'd8' },
        success: 'Check! The black king has to run to h7.',
      },
      {
        id: 'escape-check',
        text: 'Now you are the one in check: the rook on e8 attacks your whole e-file. Move your king to a square where it is safe.',
        hint: 'Tap your king, then any square off the e-file.',
        fen: 'k3r3/8/8/8/8/8/8/4K3 w - - 0 1',
        goal: { type: 'escapeCheck' },
        success: 'Safe! When in check you have three options: move the king, block the attack, or capture the attacker.',
      },
    ],
  },
  {
    id: 'checkmate',
    title: 'Checkmate',
    subtitle: 'Trapping the king for good',
    steps: [
      {
        id: 'back-rank-mate',
        text: 'Checkmate ends the game: the king is attacked and has no escape. The black king is boxed in by its own pawns — deliver mate with your rook.',
        hint: 'Tap your rook on a1, then a8.',
        fen: '7k/6pp/8/8/8/8/6PP/R5K1 w - - 0 1',
        goal: { type: 'checkmate' },
        success: 'Checkmate! That pattern is called a back-rank mate — the king suffocates behind its own pawns.',
      },
      {
        id: 'queen-mate',
        text: 'Your turn to find a mate in one. The black king is stuck on the back rank again.',
        hint: 'Your queen can reach the 8th rank in a single move.',
        fen: '6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1',
        goal: { type: 'checkmate' },
        success: 'Mate again! Look for this pattern in your own games.',
      },
    ],
  },
  {
    id: 'castling',
    title: 'Castling',
    subtitle: 'Getting the king to safety',
    steps: [
      {
        id: 'castle-kingside',
        text: 'Castling moves two pieces at once: the king jumps two squares toward the rook, and the rook hops over to the other side. Castle kingside by moving your king from e1 to g1.',
        hint: 'Tap the king on e1, then g1.',
        fen: '4k3/8/8/8/8/8/8/4K2R w K - 0 1',
        goal: { type: 'moveTo', from: 'e1', to: 'g1' },
        success: 'That is castling. You may only castle if the king and rook have not moved, the squares between them are empty, and the king does not pass through check.',
      },
    ],
  },
  {
    id: 'putting-it-together',
    title: 'Putting it together',
    subtitle: 'Two rooks working as a team',
    steps: [
      {
        id: 'ladder-mate',
        text: 'Rooks work beautifully together: one cuts off the king, the other delivers mate. Find the mate in one.',
        hint: 'One rook already controls the 7th rank. Use the other on the 8th.',
        fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1',
        goal: { type: 'checkmate' },
        success: 'That is a ladder mate. You now know the basics — head to Play and try them out.',
      },
    ],
  },
];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}
