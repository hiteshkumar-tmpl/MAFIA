import React, { useState } from 'react';
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import Screen, { PhaseIndicator } from './components/Screen';
import PlayerEntry from './components/PlayerEntry';
import RoleReveal from './components/RoleReveal';
import NightPhase from './components/NightPhase';
import DayPhase from './components/DayPhase';
import Voting from './components/Voting';
import EndGame from './components/EndGame';
import type { GameState } from './types';
import {
  createInitialState,
  startGame,
  nextPhase,
  applyNightChoice,
  applyVote,
  applyDayElimination,
  resetGame
} from './logic/stateMachine';

function GameFooter({ gameState }: { gameState: GameState }) {
  const aliveCount = gameState.players.filter(p => p.alive).length;
  
  return (
    <footer className="bg-card border-t border-border p-4 text-center">
      <div className="text-sm text-muted-foreground">
        <div data-testid="text-game-status">
          {gameState.phase === 'SETUP' ? 'Game not started' : `Game in progress`}
        </div>
        <div className="mt-1">
          <span data-testid="text-alive-players-count">{aliveCount}</span> players alive • 
          <span className="ml-1" data-testid="text-current-day">Day {gameState.dayCount}</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialState());
  const [playerNames, setPlayerNames] = useState<string[]>([]);

  // Handlers for player entry
  const handleAddPlayer = (name: string) => {
    setPlayerNames(prev => [...prev, name]);
  };

  const handleRemovePlayer = (index: number) => {
    setPlayerNames(prev => prev.filter((_, i) => i !== index));
  };

  const handleStartGame = () => {
    try {
      const newState = startGame(gameState, playerNames);
      setGameState(newState);
    } catch (error) {
      console.error('Failed to start game:', error);
    }
  };

  // Handler for role reveal completion
  const handleRoleRevealComplete = () => {
    setGameState(prevState => nextPhase(prevState));
  };

  // Handler for night phase actions
  const handleMafiaChoice = (targetId: string | null) => {
    setGameState(prevState => applyNightChoice(prevState, 'Mafia', targetId));
  };

  const handleHealerChoice = (targetId: string | null) => {
    setGameState(prevState => applyNightChoice(prevState, 'Healer', targetId));
  };

  const handleNightComplete = () => {
    setGameState(prevState => nextPhase(prevState));
  };

  // Handler for day phase
  const handleStartVoting = () => {
    setGameState(prevState => nextPhase(prevState));
  };

  // Handler for voting
  const handleVote = (voterId: string, targetId: string) => {
    setGameState(prevState => applyVote(prevState, voterId, targetId));
  };

  const handleVotingComplete = (eliminatedId: string) => {
    setGameState(prevState => {
      const stateWithElimination = applyDayElimination(prevState, eliminatedId);
      return nextPhase(stateWithElimination);
    });
  };

  // Handler for play again
  const handlePlayAgain = () => {
    setGameState(resetGame());
    setPlayerNames([]);
  };

  return (
    <TooltipProvider>
      <Screen>
        <PhaseIndicator phase={gameState.phase} />
        
        {gameState.phase === 'SETUP' && (
          <PlayerEntry
            players={playerNames}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onStartGame={handleStartGame}
          />
        )}
        
        {gameState.phase === 'ROLE_REVEAL' && (
          <RoleReveal
            players={gameState.players}
            onComplete={handleRoleRevealComplete}
          />
        )}
        
        {gameState.phase === 'NIGHT' && (
          <NightPhase
            players={gameState.players}
            nightState={gameState.night}
            dayCount={gameState.dayCount}
            onMafiaChoice={handleMafiaChoice}
            onHealerChoice={handleHealerChoice}
            onComplete={handleNightComplete}
          />
        )}
        
        {gameState.phase === 'DAY' && (
          <DayPhase
            players={gameState.players}
            nightState={gameState.night}
            dayCount={gameState.dayCount}
            onStartVoting={handleStartVoting}
          />
        )}
        
        {gameState.phase === 'VOTING' && (
          <Voting
            players={gameState.players}
            votes={gameState.votes}
            onVote={handleVote}
            onComplete={handleVotingComplete}
          />
        )}
        
        {gameState.phase === 'CHECK_WIN' && (
          <div className="flex-1 px-4 py-6 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Checking win conditions...</p>
          </div>
        )}
        
        {gameState.phase === 'END' && (
          <EndGame
            gameState={gameState}
            onPlayAgain={handlePlayAgain}
          />
        )}
        
        <GameFooter gameState={gameState} />
      </Screen>
      
      <Toaster />
      
      {/* Accessibility announcements */}
      <div aria-live="polite" className="sr-only" data-testid="aria-announcements">
        {/* Screen reader announcements will be managed by components */}
      </div>
    </TooltipProvider>
  );
}
