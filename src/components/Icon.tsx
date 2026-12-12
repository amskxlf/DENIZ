type IconName = 'learn' | 'puzzles' | 'coach' | 'friend';

const PATHS: Record<IconName, string> = {
  learn: 'M4 5.2A1.7 1.7 0 0 1 5.7 3.5H19v14H5.7A1.7 1.7 0 0 0 4 19.2V5.2ZM8 7.5h7M8 11h5',
  puzzles: 'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm12.5 0v6M14 17h6',
  coach: 'M4 5.5h16v10H9.5L4 19.5v-14ZM8.5 10.5h7',
  friend: 'M8.5 11.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5M16.5 5.6a2.6 2.6 0 0 1 0 5.1M17 14.6c1.9.4 3.2 1.8 3.6 4.1',
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
