import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player, NightState } from '../types';

interface DayPhaseProps {
  players: Player[];
  nightState: NightState;
  dayCount: number;
  onStartVoting: () => void;
}

export default function DayPhase({
  players,
  nightState,
  dayCount,
  onStartVoting
}: DayPhaseProps) {
  const alivePlayers = players.filter(p => p.alive);
  const eliminatedPlayer = nightState.resolution?.eliminatedId
    ? players.find(p => p.id === nightState.resolution?.eliminatedId)
    : null;

  const eliminationMessage = eliminatedPlayer
    ? `${eliminatedPlayer.name} was eliminated last night.`
    : "No one was eliminated last night.";

  const eliminationDetails = nightState.resolution?.reason || "";

  return (
    <main className="flex-1 px-4 py-6">
      <div className="space-y-6 text-center">
        <Card className="bg-gradient-to-b from-yellow-600/20 to-orange-600/20">
          <CardContent className="p-8">
            <h1 className="text-3xl font-bold mb-4">Dawn Breaks</h1>
            <div className="text-lg text-accent font-semibold mb-4" data-testid="text-day-count">
              Day {dayCount}
            </div>
            
            <Card className="mt-6">
              <CardContent className="p-6">
                <div className="text-xl font-semibold mb-2" data-testid="text-elimination-message">
                  {eliminationMessage}
                </div>
                <div className="text-muted-foreground" data-testid="text-elimination-details">
                  {eliminationDetails}
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Remaining Players</h3>
            <div className="grid grid-cols-2 gap-2">
              {alivePlayers.map((player) => (
                <div
                  key={player.id}
                  className="p-3 bg-secondary rounded-md"
                  data-testid={`alive-player-${player.id}`}
                >
                  <div className="font-medium">{player.name}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Button
          onClick={onStartVoting}
          className="w-full py-4 text-lg font-bold"
          data-testid="button-start-voting"
        >
          Start Voting
        </Button>
      </div>
    </main>
  );
}
