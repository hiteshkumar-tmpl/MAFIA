import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player, VoteMap } from '../types';
import { pickOne } from '../utils/rng';

interface VotingProps {
  players: Player[];
  votes: VoteMap;
  onVote: (voterId: string, targetId: string) => void;
  onComplete: (eliminatedId: string) => void;
}

interface TieModalProps {
  tiedPlayers: { player: Player; votes: number }[];
  onRevote: () => void;
  onRandomEliminate: () => void;
}

function TieModal({ tiedPlayers, onRevote, onRandomEliminate }: TieModalProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-4 text-center text-destructive">Tie Detected</h2>
          
          <div className="mb-6">
            <p className="text-center mb-4">The following players are tied:</p>
            <div className="space-y-2">
              {tiedPlayers.map(({ player, votes }) => (
                <div
                  key={player.id}
                  className="bg-secondary p-3 rounded-md text-center"
                  data-testid={`tied-player-${player.id}`}
                >
                  <span className="font-medium">{player.name}</span>
                  <span className="text-muted-foreground"> - {votes} votes</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-3">
            <Button
              onClick={onRevote}
              className="w-full py-3 font-semibold"
              data-testid="button-revote"
            >
              Revote
            </Button>
            <Button
              onClick={onRandomEliminate}
              variant="destructive"
              className="w-full py-3 font-semibold"
              data-testid="button-random-eliminate"
            >
              Random Eliminate
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Voting({ players, votes, onVote, onComplete }: VotingProps) {
  const [currentVoterIndex, setCurrentVoterIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [showTieModal, setShowTieModal] = useState(false);
  const [tiedPlayers, setTiedPlayers] = useState<{ player: Player; votes: number }[]>([]);
  const [isRevote, setIsRevote] = useState(false);
  const [revoteTargets, setRevoteTargets] = useState<string[]>([]);

  const alivePlayers = players.filter(p => p.alive);
  const votersLeft = isRevote 
    ? alivePlayers 
    : alivePlayers.filter(p => !votes[p.id]);
  
  const currentVoter = votersLeft[currentVoterIndex];
  
  const votingTargets = isRevote
    ? alivePlayers.filter(p => revoteTargets.includes(p.id))
    : alivePlayers.filter(p => p.id !== currentVoter?.id);

  const votesCount = Object.keys(votes).length;
  const totalVoters = alivePlayers.length;
  const voteProgress = `${votesCount}/${totalVoters}`;
  const voteProgressPercent = (votesCount / totalVoters) * 100;

  const handleCastVote = () => {
    if (!currentVoter || !selectedTarget) return;
    
    onVote(currentVoter.id, selectedTarget);
    setSelectedTarget(null);
  };

  const handleConfirmVote = () => {
    const nextIndex = currentVoterIndex + 1;
    
    if (nextIndex < votersLeft.length) {
      setCurrentVoterIndex(nextIndex);
    } else {
      // All votes cast, tally results
      tallyVotes();
    }
  };

  const tallyVotes = () => {
    const voteCount: Record<string, number> = {};
    const relevantTargets = isRevote ? revoteTargets : alivePlayers.map(p => p.id);
    
    // Count votes
    Object.values(votes).forEach(targetId => {
      if (relevantTargets.includes(targetId)) {
        voteCount[targetId] = (voteCount[targetId] || 0) + 1;
      }
    });

    // Find maximum votes
    const maxVotes = Math.max(...Object.values(voteCount));
    const topCandidates = Object.entries(voteCount)
      .filter(([_, count]) => count === maxVotes)
      .map(([playerId]) => playerId);

    if (topCandidates.length === 1) {
      // Clear winner
      onComplete(topCandidates[0]);
    } else {
      // Tie detected
      const tied = topCandidates.map(playerId => ({
        player: players.find(p => p.id === playerId)!,
        votes: maxVotes
      }));
      setTiedPlayers(tied);
      setShowTieModal(true);
    }
  };

  const handleRevote = () => {
    setIsRevote(true);
    setRevoteTargets(tiedPlayers.map(t => t.player.id));
    setCurrentVoterIndex(0);
    setShowTieModal(false);
    // Clear votes for revote
    const clearedVotes: VoteMap = {};
    Object.keys(votes).forEach(voterId => {
      clearedVotes[voterId] = votes[voterId]; // Keep original votes for non-tied players
    });
  };

  const handleRandomEliminate = () => {
    const randomPlayer = pickOne(tiedPlayers);
    onComplete(randomPlayer.player.id);
  };

  // Show completion message if all votes are in and we're processing
  if (!currentVoter && !showTieModal) {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6 text-center">
          <Card>
            <CardContent className="p-8">
              <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <h2 className="text-2xl font-semibold mb-2">Tallying votes...</h2>
              <p className="text-muted-foreground">Processing results...</p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Day Vote</h1>
            <p className="text-muted-foreground">
              {isRevote ? "Revote among tied players" : "Pass the phone. Each player taps one suspect."}
            </p>
          </div>

          <Card className="bg-primary/20 border border-primary/30">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2">
                It's <span data-testid="text-current-voter">{currentVoter?.name}</span>'s turn to vote
              </h2>
              <p className="text-muted-foreground">
                {isRevote ? "Select one of the tied players" : "Select one player to eliminate"}
              </p>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {votingTargets.map((player) => (
              <Button
                key={player.id}
                variant="ghost"
                onClick={() => setSelectedTarget(player.id)}
                className={`w-full text-left p-4 rounded-md transition-colors border-2 ${
                  selectedTarget === player.id
                    ? 'border-primary bg-primary/10'
                    : 'border-transparent hover:bg-secondary hover:border-primary'
                }`}
                data-testid={`button-vote-target-${player.id}`}
              >
                <span className="font-medium">{player.name}</span>
                <span className="text-muted-foreground ml-2">Vote to eliminate</span>
              </Button>
            ))}
          </div>

          <div className="flex space-x-4">
            <Button
              onClick={handleCastVote}
              disabled={!selectedTarget}
              className="flex-1 py-3 font-semibold bg-accent hover:bg-accent/90 text-accent-foreground"
              data-testid="button-cast-vote"
            >
              Cast Vote
            </Button>
            <Button
              onClick={handleConfirmVote}
              disabled={!votes[currentVoter?.id || '']}
              className="flex-1 py-3 font-semibold"
              data-testid="button-confirm-vote"
            >
              Confirm Vote
            </Button>
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Votes Cast</span>
                <span data-testid="text-vote-progress">{voteProgress}</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2 mt-2">
                <div 
                  className="bg-accent h-2 rounded-full transition-all" 
                  style={{ width: `${voteProgressPercent}%` }}
                  data-testid="progress-voting"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {showTieModal && (
        <TieModal
          tiedPlayers={tiedPlayers}
          onRevote={handleRevote}
          onRandomEliminate={handleRandomEliminate}
        />
      )}
    </>
  );
}
