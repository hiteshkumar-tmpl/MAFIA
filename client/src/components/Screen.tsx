import React from 'react';
import type { GamePhase } from '../types';

interface ScreenProps {
  children: React.ReactNode;
  className?: string;
}

interface PhaseIndicatorProps {
  phase: GamePhase;
}

function PhaseIndicator({ phase }: PhaseIndicatorProps) {
  const phaseLabels: Record<GamePhase, string> = {
    SETUP: "Setup",
    ROLE_REVEAL: "Role Reveal",
    NIGHT: "Night",
    DAY: "Day",
    VOTING: "Voting",
    CHECK_WIN: "Check Win",
    END: "End"
  };

  return (
    <header className="phase-indicator text-center py-3 px-4">
      <div className="text-primary-foreground font-semibold text-lg">
        {phaseLabels[phase]}
      </div>
    </header>
  );
}

export default function Screen({ children, className = "" }: ScreenProps) {
  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      {children}
    </div>
  );
}

export { PhaseIndicator };
