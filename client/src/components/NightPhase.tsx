import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player, NightState } from '../types';

interface NightPhaseProps {
  players: Player[];
  nightState: NightState;
  dayCount: number;
  onMafiaChoice: (targetId: string | null) => void;
  onHealerChoice: (targetId: string | null) => void;
  onComplete: () => void;
}

type NightStep = 'intro' | 'mafia' | 'healer' | 'resolving';

export default function NightPhase({
  players,
  nightState,
  dayCount,
  onMafiaChoice,
  onHealerChoice,
  onComplete
}: NightPhaseProps) {
  const [step, setStep] = useState<NightStep>('intro');
  const [selectedMafiaTarget, setSelectedMafiaTarget] = useState<string | null>(null);
  const [selectedHealerTarget, setSelectedHealerTarget] = useState<string | null>(null);

  const alivePlayers = players.filter(p => p.alive);
  const mafiaTargets = alivePlayers.filter(p => p.role !== 'Mafia');

  const handleStartNight = () => {
    setStep('mafia');
  };

  const handleMafiaConfirm = () => {
    onMafiaChoice(selectedMafiaTarget);
    setStep('healer');
  };

  const handleHealerConfirm = () => {
    onHealerChoice(selectedHealerTarget);
    setStep('resolving');
    
    // Auto-complete after a short delay
    setTimeout(() => {
      onComplete();
    }, 2000);
  };

  // Night introduction
  if (step === 'intro') {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6 text-center">
          <Card className="bg-gradient-to-b from-purple-900/50 to-blue-900/50">
            <CardContent className="p-8">
              <h1 className="text-3xl font-bold mb-4">Night Falls</h1>
              <p className="text-xl text-muted-foreground mb-6">Everyone close your eyes.</p>
              <div className="text-lg">
                <div className="text-accent font-semibold" data-testid="text-night-count">
                  Night {dayCount + 1}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Button
            onClick={handleStartNight}
            className="w-full py-4 text-lg font-bold"
            data-testid="button-begin-night"
          >
            Begin Night Actions
          </Button>
        </div>
      </main>
    );
  }

  // Mafia action
  if (step === 'mafia') {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6">
          <Card className="bg-destructive/20 border border-destructive/30">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-destructive mb-4">Mafia, open your eyes</h2>
              <p className="text-lg mb-6">Choose one target.</p>
              
              <div className="space-y-2">
                {mafiaTargets.map((player) => (
                  <Button
                    key={player.id}
                    variant="ghost"
                    onClick={() => setSelectedMafiaTarget(player.id)}
                    className={`w-full text-left p-4 rounded-md transition-colors border-2 ${
                      selectedMafiaTarget === player.id
                        ? 'border-destructive bg-destructive/10'
                        : 'border-transparent hover:bg-secondary hover:border-destructive'
                    }`}
                    data-testid={`button-mafia-target-${player.id}`}
                  >
                    <span className="font-medium">{player.name}</span>
                    <span className="text-muted-foreground ml-2">({player.role})</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Button
            onClick={handleMafiaConfirm}
            disabled={!selectedMafiaTarget}
            className="w-full py-4 text-lg font-bold bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            data-testid="button-confirm-mafia-target"
          >
            Confirm Target
          </Button>
        </div>
      </main>
    );
  }

  // Healer action
  if (step === 'healer') {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6">
          <Card className="bg-accent/20 border border-accent/30">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-accent mb-4">Healer, open your eyes</h2>
              <p className="text-lg mb-6">Choose one player to protect.</p>
              
              <div className="space-y-2">
                {alivePlayers.map((player) => (
                  <Button
                    key={player.id}
                    variant="ghost"
                    onClick={() => setSelectedHealerTarget(player.id)}
                    className={`w-full text-left p-4 rounded-md transition-colors border-2 ${
                      selectedHealerTarget === player.id
                        ? 'border-accent bg-accent/10'
                        : 'border-transparent hover:bg-secondary hover:border-accent'
                    }`}
                    data-testid={`button-healer-target-${player.id}`}
                  >
                    <span className="font-medium">{player.name}</span>
                    <span className="text-muted-foreground ml-2">
                      ({player.role}{player.role === 'Healer' ? ' - You' : ''})
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Button
            onClick={handleHealerConfirm}
            disabled={!selectedHealerTarget}
            className="w-full py-4 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground"
            data-testid="button-confirm-healer-protection"
          >
            Confirm Protection
          </Button>
        </div>
      </main>
    );
  }

  // Resolving
  return (
    <main className="flex-1 px-4 py-6">
      <div className="space-y-6 text-center">
        <Card>
          <CardContent className="p-8">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <h2 className="text-2xl font-semibold mb-2">Resolving night results...</h2>
            <p className="text-muted-foreground">Processing actions...</p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
