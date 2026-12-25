
export interface TeamInfo {
  name: string;
  short: string;
  flag: string;
  primary: string;
}

export interface MatchSummary {
  id: string;
  teamA: TeamInfo;
  teamB: TeamInfo;
  format: string;
  venue: string;
  status: string;
  live: boolean;
  featured?: boolean;
  result?: string;
}

export interface BallEvent {
  seq: number;
  key: string;
  over: number;
  ballInOver: number;
  legal: boolean;
  runs: number;
  batterRuns?: number;
  extraRuns?: number;
  extra: 'wd' | 'nb' | 'b' | 'lb' | null;
  wicket: { how: string; out: string } | null;
  boundary: 4 | 6 | null;
  batsman: string;
  bowler: string;
  commentary: string;
  ts: number;
}

export interface LeaderboardRow {
  rank: number;
  userId: string;
  username: string;
  avatar: string;
  points: number;
  correct: number;
  total: number;
  isCurrentUser?: boolean;
  trend?: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  text: string;
  ts: number;
  flagged?: boolean;
  own?: boolean;
}

export interface AskAnswer {
  answer: string;
  source: 'live-data' | 'demo';
}

export interface SimStatus {
  running: boolean;
  mode: 'server' | 'demo';
  balls: number;
}

export type SimAction = 'start' | 'stop' | 'single-ball';

export interface BatStat {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  out: boolean;
  onStrike: boolean;
}

export interface BowlStat {
  name: string;
  runs: number;
  balls: number;
  wickets: number;
  maidens: number;
  current: boolean;
}

export interface Partnership {
  batsmen: string;
  runs: number;
  balls: number;
  live: boolean;
}

export interface MatchStateView {
  battingTeam: string;
  runs: number;
  wickets: number;
  overs: string;
  ballsThisOver: BallEvent[];
  crr: string;
  timeline: BallEvent[];
  batStats: BatStat[];
  bowlStats: BowlStat[];
  partnership: Partnership;
  partnerships: Partnership[];
  status: string;
}

export interface PredictionBucket {
  id: string;
  label: string;
  min: number;
  max: number;
  hint: string;
}

export interface PredictionState {
  overNumber: number;
  buckets: PredictionBucket[];
  locked: boolean;
  lockTime: number;
  submitted: string | null;
  lastOverRuns: number | null;
  lastOverCorrect: boolean;
  points: number;
  streak: number;
}

export interface Scores {
  runs: number;
  wickets: number;
  overs: number;
  balls: number;
}
