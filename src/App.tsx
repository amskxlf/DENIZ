import { useState } from 'react';
import { Icon } from './components/Icon';
import { LearnScreen } from './screens/LearnScreen';
import { PuzzlesScreen } from './screens/PuzzlesScreen';
import { PlayScreen } from './screens/PlayScreen';
import { FriendScreen } from './screens/FriendScreen';
import { useProgress } from './lib/progress';

type Tab = 'learn' | 'puzzles' | 'coach' | 'friend';

const TABS: { id: Tab; label: string; icon: 'learn' | 'puzzles' | 'coach' | 'friend' }[] = [
  { id: 'learn', label: 'Learn', icon: 'learn' },
  { id: 'puzzles', label: 'Puzzles', icon: 'puzzles' },
  { id: 'coach', label: 'Coach', icon: 'coach' },
  { id: 'friend', label: 'Friend', icon: 'friend' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('learn');
  const { progress, completeStep, solvePuzzle, recordGame } = useProgress();

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ♞
          </span>
          <div>
            <h1>Learn Chess</h1>
            <div className="brand-sub">From the first move to your first game</div>
          </div>
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="Sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className="tab"
            onClick={() => setTab(item.id)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <main>
        {tab === 'learn' && <LearnScreen progress={progress} onStepComplete={completeStep} />}
        {tab === 'puzzles' && <PuzzlesScreen progress={progress} onSolve={solvePuzzle} />}
        {tab === 'coach' && <PlayScreen onGameEnd={recordGame} />}
        {tab === 'friend' && <FriendScreen />}
      </main>
    </div>
  );
}
