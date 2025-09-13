import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Player, VoteMap } from '../types';

interface VotingProps {
  players: Player[];
  votes: VoteMap;
  onVote: (voterId: string, targetId: string) => void;
  onComplete: (eliminatedId: string) => void;
}


export default function Voting({ players, votes, onVote, onComplete }: VotingProps) {
  const [currentVoterIndex, setCurrentVoterIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [voteResults, setVoteResults] = useState<{ player: Player; voteCount: number }[]>([]);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [wasTie, setWasTie] = useState(false);

  const alivePlayers = players.filter(p => p.alive);
  const votersLeft = alivePlayers.filter(p => !votes[p.id]);
  
  const currentVoter = votersLeft[currentVoterIndex];
  
  const votingTargets = alivePlayers.filter(p => p.id !== currentVoter?.id);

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
    // After confirming vote, always reset to first remaining voter
    const remainingVoters = alivePlayers.filter(p => !votes[p.id] && votes[currentVoter?.id || '']);
    
    if (remainingVoters.length > 0) {
      setCurrentVoterIndex(0); // Always start from first remaining voter
    } else {
      // All votes cast, tally results
      tallyVotes();
    }
  };

  const tallyVotes = () => {
    const voteCount: Record<string, number> = {};
    const relevantTargets = alivePlayers.map(p => p.id);
    
    // Count votes
    Object.values(votes).forEach(targetId => {
      if (relevantTargets.includes(targetId)) {
        voteCount[targetId] = (voteCount[targetId] || 0) + 1;
      }
    });

    // Create results array for all players who received votes
    const results = Object.entries(voteCount).map(([playerId, count]) => ({
      player: players.find(p => p.id === playerId)!,
      voteCount: count
    })).sort((a, b) => b.voteCount - a.voteCount);

    // Find maximum votes
    const maxVotes = Math.max(...Object.values(voteCount));
    const topCandidates = Object.entries(voteCount)
      .filter(([_, count]) => count === maxVotes)
      .map(([playerId]) => playerId);

    setVoteResults(results);

    if (topCandidates.length === 1) {
      // Clear winner
      setEliminatedPlayer(players.find(p => p.id === topCandidates[0])!);
      setWasTie(false);
    } else {
      // Tie detected - no elimination per user requirement
      setEliminatedPlayer(null);
      setWasTie(true);
    }
    
    setShowResults(true);
  };


  // Show completion message if all votes are in and we're processing
  if (!currentVoter && !showResults) {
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

  // Show voting results
  if (showResults) {
    const handleContinue = () => {
      if (eliminatedPlayer) {
        onComplete(eliminatedPlayer.id);
      } else {
        // No elimination due to tie
        onComplete(''); // Empty string indicates no elimination
      }
    };

    return (
      <main className="flex-1 px-4 py-6">
        <div className="space-y-6 text-center">
          <Card>
            <CardContent className="p-8">
              <h1 className="text-3xl font-bold mb-4">Voting Results</h1>
              
              {wasTie ? (
                <div className="mb-6">
                  <div className="text-xl font-semibold text-destructive mb-2" data-testid="text-tie-result">
                    It's a tie! No one is eliminated.
                  </div>
                  <p className="text-muted-foreground">
                    Multiple players received the same number of votes.
                  </p>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="text-xl font-semibold mb-2" data-testid="text-elimination-result">
                    {eliminatedPlayer?.name} is eliminated!
                  </div>
                  <p className="text-muted-foreground">
                    Received the most votes from the village.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4">Vote Breakdown</h3>
              <div className="space-y-4">
                {voteResults.map(({ player, voteCount }) => {
                  const votersForThisPlayer = alivePlayers.filter(voter => votes[voter.id] === player.id);
                  return (
                    <div
                      key={player.id}
                      className="p-3 bg-secondary rounded-md"
                      data-testid={`vote-result-${player.id}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{player.name}</span>
                        <span className="text-accent font-semibold">{voteCount} votes</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Voted for by: {votersForThisPlayer.map(voter => voter.name).join(", ")}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleContinue}
            className="w-full py-4 text-lg font-bold"
            data-testid="button-continue-from-results"
          >
            Continue
          </Button>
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
              Pass the phone. Each player taps one suspect.
            </p>
          </div>

          <Card className="bg-primary/20 border border-primary/30">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2">
                It's <span data-testid="text-current-voter">{currentVoter?.name}</span>'s turn to vote
              </h2>
              <p className="text-muted-foreground">
                Select one player to eliminate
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

    </>
  );
}
