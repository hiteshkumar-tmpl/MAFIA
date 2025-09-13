import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player } from '../types';
import { getRoleDescription } from '../logic/rolesConfig';
import { countdown } from '../utils/timers';

interface RoleRevealProps {
  players: Player[];
  onComplete: () => void;
}

export default function RoleReveal({ players, onComplete }: RoleRevealProps) {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [showRole, setShowRole] = useState(false);
  const [countdownValue, setCountdownValue] = useState(3);
  const [isHidden, setIsHidden] = useState(false);

  const currentPlayer = players[currentPlayerIndex];
  const isLastPlayer = currentPlayerIndex === players.length - 1;

  const handlePlayerConfirm = async () => {
    setShowRole(true);
    
    // Start countdown
    await countdown(3, (remaining) => {
      setCountdownValue(remaining);
    });
    
    setShowRole(false);
    setIsHidden(true);
  };

  const handleNext = () => {
    if (isLastPlayer) {
      onComplete();
    } else {
      setCurrentPlayerIndex(prev => prev + 1);
      setShowRole(false);
      setIsHidden(false);
      setCountdownValue(3);
    }
  };

  if (!currentPlayer) return null;

  // Pass phone screen
  if (!showRole && !isHidden) {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-8 text-center">
          <div className="space-y-6">
            <Card>
              <CardContent className="p-8 space-y-4">
                <h2 className="text-2xl font-bold">Pass the phone to</h2>
                <div className="text-4xl font-bold text-primary" data-testid="text-current-player">
                  {currentPlayer.name}
                </div>
                <p className="text-muted-foreground text-lg">No one else should look.</p>
              </CardContent>
            </Card>
            
            <Button
              onClick={handlePlayerConfirm}
              className="w-full py-4 text-lg font-bold"
              data-testid="button-confirm-player"
            >
              I'm {currentPlayer.name}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // Role display screen
  if (showRole) {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6 text-center">
          <Card className="bg-gradient-to-b from-primary/20 to-accent/20 border border-primary/30">
            <CardContent className="p-8">
              <h2 className="text-2xl font-semibold mb-4">You are</h2>
              <div className="text-5xl font-bold text-primary mb-6" data-testid="text-player-role">
                {currentPlayer.role}
              </div>
              <p className="text-lg text-muted-foreground" data-testid="text-role-description">
                {getRoleDescription(currentPlayer.role)}
              </p>
            </CardContent>
          </Card>
          
          <Card className="countdown-animation bg-secondary">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-accent">
                Hiding in <span data-testid="text-countdown">{countdownValue}</span>...
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  // Hidden screen
  return (
    <main className="flex-1 px-4 py-6">
      <div className="space-y-6 text-center">
        <Card>
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold mb-4">Hidden.</h2>
            <p className="text-lg text-muted-foreground">Pass the phone to the next player.</p>
          </CardContent>
        </Card>
        
        <Button
          onClick={handleNext}
          className="w-full py-4 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground"
          data-testid={isLastPlayer ? "button-proceed-to-night" : "button-next-player"}
        >
          {isLastPlayer ? "Proceed to Night 1" : "Next"}
        </Button>
      </div>
    </main>
  );
}
