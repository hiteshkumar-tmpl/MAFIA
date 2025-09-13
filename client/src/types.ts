export type RoleName = "Villager" | "Mafia" | "Healer";

export type Player = {
  id: string;        // uuid
  name: string;
  role: RoleName;
  alive: boolean;
};

export type GamePhase =
  | "SETUP"
  | "ROLE_REVEAL"
  | "NIGHT"
  | "DAY"
  | "VOTING"
  | "CHECK_WIN"
  | "END";

export type NightState = {
  pendingElimination: string | null;  // playerId chosen by Mafia
  protectedPlayerId: string | null;   // playerId chosen by Healer
  resolution?: { eliminatedId: string | null; reason: string };
};

export type VoteMap = Record<string /*voterId*/, string /*targetId*/>;

export type GameState = {
  players: Player[];
  phase: GamePhase;
  dayCount: number;      // starts at 1 after Night 1 resolves
  night: NightState;
  votes: VoteMap;
  winner?: "Village" | "Mafia";
  winReason?: string;
};
