import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { X } from 'lucide-react';

interface PlayerEntryProps {
  players: string[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (index: number) => void;
  onStartGame: () => void;
}

export default function PlayerEntry({
  players,
  onAddPlayer,
  onRemovePlayer,
  onStartGame
}: PlayerEntryProps) {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [error, setError] = useState('');

  const handleAddPlayer = () => {
    const trimmedName = newPlayerName.trim();
    
    if (!trimmedName) {
      setError('Name cannot be empty');
      return;
    }
    
    if (players.some(p => p.toLowerCase() === trimmedName.toLowerCase())) {
      setError('This name is already taken');
      return;
    }
    
    if (players.length >= 12) {
      setError('Maximum 12 players allowed');
      return;
    }
    
    onAddPlayer(trimmedName);
    setNewPlayerName('');
    setError('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddPlayer();
    }
  };

  const canStart = players.length >= 5;

  return (
    <main className="flex-1 px-4 py-6">
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Add Players</h1>
          <p className="text-muted-foreground">Enter names one by one and tap Add.</p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Enter player name..."
                value={newPlayerName}
                onChange={(e) => {
                  setNewPlayerName(e.target.value);
                  setError('');
                }}
                onKeyPress={handleKeyPress}
                className="text-lg py-3"
                data-testid="input-player-name"
              />
              {error && (
                <div className="text-destructive text-sm" data-testid="text-error">
                  {error}
                </div>
              )}
            </div>
            
            <Button 
              onClick={handleAddPlayer}
              className="w-full py-3 text-lg font-semibold"
              data-testid="button-add-player"
            >
              Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4">
              Players ({players.length}/12)
            </h3>
            
            <div className="space-y-2">
              {players.map((name, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 bg-secondary rounded-md"
                  data-testid={`player-item-${index}`}
                >
                  <span className="font-medium">{name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemovePlayer(index)}
                    className="text-destructive hover:bg-destructive/20 p-2"
                    data-testid={`button-remove-player-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            <div className="text-center text-muted-foreground mt-4" data-testid="text-players-status">
              {canStart 
                ? `Ready to start with ${players.length} players` 
                : `Need at least ${5 - players.length} more players to start`
              }
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={onStartGame}
          disabled={!canStart}
          className="w-full py-4 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground"
          data-testid="button-start-role-reveal"
        >
          Start Role Reveal
        </Button>
      </div>
    </main>
  );
}
