import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player, GameState } from '../types';

interface EndGameProps {
  gameState: GameState;
  onPlayAgain: () => void;
}

export default function EndGame({ gameState, onPlayAgain }: EndGameProps) {
  const { winner, winReason, players, dayCount } = gameState;
  
  const totalPlayers = players.length;
  const alivePlayers = players.filter(p => p.alive);
  const mafiaPlayers = players.filter(p => p.role === 'Mafia');
  const mafiaEliminated = mafiaPlayers.filter(p => !p.alive).length;
  const villageSurvivors = alivePlayers.filter(p => p.role !== 'Mafia').length;

  const winTitle = winner === "Village" ? "Village Wins!" : "Mafia Wins!";
  const winMessage = winner === "Village" 
    ? "All mafia have been eliminated."
    : "Mafia now control the vote.";

  return (
    <main className="flex-1 px-4 py-6">
      <div className="space-y-6 text-center">
        <Card className="bg-gradient-to-b from-primary/20 to-accent/20">
          <CardContent className="p-8">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-win-title">
              {winTitle}
            </h1>
            <p className="text-xl mb-6" data-testid="text-win-message">
              {winMessage}
            </p>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Reason:</h3>
                <p className="text-muted-foreground" data-testid="text-win-reason">
                  {winReason}
                </p>
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4">Final Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <Card className="bg-secondary">
                <CardContent className="p-3">
                  <div className="font-medium">Days Survived</div>
                  <div className="text-muted-foreground" data-testid="text-days-played">
                    {dayCount}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-secondary">
                <CardContent className="p-3">
                  <div className="font-medium">Players</div>
                  <div className="text-muted-foreground" data-testid="text-total-players">
                    {totalPlayers}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-secondary">
                <CardContent className="p-3">
                  <div className="font-medium">Mafia Eliminated</div>
                  <div className="text-muted-foreground" data-testid="text-mafia-eliminated">
                    {mafiaEliminated}/{mafiaPlayers.length}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-secondary">
                <CardContent className="p-3">
                  <div className="font-medium">Village Survivors</div>
                  <div className="text-muted-foreground" data-testid="text-village-survivors">
                    {villageSurvivors}
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={onPlayAgain}
          className="w-full py-4 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground"
          data-testid="button-play-again"
        >
          Play Again
        </Button>
      </div>
    </main>
  );
}
