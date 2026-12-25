
import type {
  MatchSummary,
  ChatMessage,
  LeaderboardRow,
  BallEvent,
  BatStat,
  BowlStat,
  Partnership,
  MatchStateView,
  PredictionState,
} from '@/types';

export const BATTING_ORDER = [
  'R Sharma', 'S Gill', 'V Kohli', 'S Iyer', 'R Pant',
  'H Pandya', 'R Jadeja', 'A Patel', 'M Shami', 'J Bumrah', 'K Yadav',
];

export const BOWLERS_AUS = [
  'M Starc', 'P Cummins', 'J Hazlewood', 'A Zampa', 'M Marsh',
];

export const demoMatches: MatchSummary[] = [
  {
    id: 'demo',
    teamA: { name: 'India', short: 'IND', flag: '🇮🇳', primary: '#3DFF88' },
    teamB: { name: 'Australia', short: 'AUS', flag: '🇦🇺', primary: '#FFD166' },
    format: 'ODI · World Cup',
    venue: 'Wankhede Stadium, Mumbai',
    status: 'India batting — 2nd innings in progress',
    live: true,
    featured: true,
  },
  {
    id: 'eng-nz',
    teamA: { name: 'England', short: 'ENG', flag: '🏴', primary: '#7CFFB2' },
    teamB: { name: 'New Zealand', short: 'NZ', flag: '🇳🇿', primary: '#9CA3AF' },
    format: 'T20I · Bilateral',
    venue: 'Lord’s, London',
    status: 'Starts 18:30 local',
    live: false,
  },
  {
    id: 'sa-sl',
    teamA: { name: 'South Africa', short: 'SA', flag: '🇿🇦', primary: '#FFD166' },
    teamB: { name: 'Sri Lanka', short: 'SL', flag: '🇱🇰', primary: '#22E56E' },
    format: 'ODI · Bilateral',
    venue: 'Newlands, Cape Town',
    status: 'South Africa won by 34 runs',
    live: false,
    result: 'SA won by 34 runs',
  },
];

export const demoChatSeed: Omit<ChatMessage, 'id'>[] = [
  {
    userId: 'u1',
    username: 'SixMachine',
    avatar: '🔥',
    text: 'That cover drive from Gill was pure silk 😍',
    ts: Date.now() - 1000 * 60 * 8,
  },
  {
    userId: 'u2',
    username: 'PitchReport',
    avatar: '📊',
    text: 'Chase looks comfortable unless Zampa lands a double-wicket over.',
    ts: Date.now() - 1000 * 60 * 6,
  },
  {
    userId: 'u3',
    username: 'GullyCricketPro',
    avatar: '🏏',
    text: 'Starc bowling too full early on. Costly at this ground.',
    ts: Date.now() - 1000 * 60 * 4,
  },
  {
    userId: 'u4',
    username: 'CoverDriveKing',
    avatar: '👑',
    text: 'Kohli making it look effortless tonight.',
    ts: Date.now() - 1000 * 60 * 2,
  },
  {
    userId: 'u5',
    username: 'YorkerHunter',
    avatar: '⚡',
    text: 'Need a wicket-maiden here or this is done.',
    ts: Date.now() - 1000 * 60,
  },
];

export const demoLeaderboard: LeaderboardRow[] = [
  { rank: 1, userId: 'u1', username: 'SixMachine', avatar: '🔥', points: 2480, correct: 61, total: 82 },
  { rank: 2, userId: 'u4', username: 'CoverDriveKing', avatar: '👑', points: 2310, correct: 57, total: 80 },
  { rank: 3, userId: 'u2', username: 'PitchReport', avatar: '📊', points: 2195, correct: 54, total: 79 },
  { rank: 4, userId: 'u3', username: 'GullyCricketPro', avatar: '🏏', points: 1980, correct: 49, total: 77 },
  { rank: 5, userId: 'u5', username: 'YorkerHunter', avatar: '⚡', points: 1840, correct: 45, total: 74 },
  { rank: 6, userId: 'u6', username: 'SpinDoctor', avatar: '🌀', points: 1610, correct: 40, total: 70 },
  { rank: 7, userId: 'u7', username: 'MidwicketMaven', avatar: '🎯', points: 1495, correct: 38, total: 71 },
  { rank: 8, userId: 'u8', username: 'StumpCam', avatar: '📹', points: 1320, correct: 33, total: 66 },
  { rank: 9, userId: 'u9', username: 'PowerplayPro', avatar: '🚀', points: 1180, correct: 30, total: 63 },
  { rank: 10, userId: 'me', username: 'You', avatar: '🌟', points: 1065, correct: 27, total: 58, isCurrentUser: true },
  { rank: 11, userId: 'u10', username: 'ThirdUmpireFan', avatar: '📺', points: 990, correct: 25, total: 61 },
  { rank: 12, userId: 'u11', username: 'ChepaukChant', avatar: '🥁', points: 875, correct: 22, total: 59 },
];

export function computeScore(events: BallEvent[]): MatchStateView {
  const batStats = new Map<string, BatStat>();
  const bowlStats = new Map<string, BowlStat>();
  const partnerships: Partnership[] = [];

  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;
  let currentBowler = '';

  const strikerStack: string[] = [];

  const addBatter = (name: string) => {
    if (!batStats.has(name)) {
      batStats.set(name, {
        name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false,
        onStrike: false,
      });
    }
  };

  const ensureBatters = () => {
    while (strikerStack.length < 2) {
      const next = BATTING_ORDER[strikerStack.length] ?? 'Sub';
      if (strikerStack.includes(next)) break;
      strikerStack.push(next);
      addBatter(next);
    }
  };

  for (const ev of events) {
    ensureBatters();

    const batterName = ev.batsman || strikerStack[0] || 'Unknown';
    addBatter(batterName);

    const batterRuns = ev.batterRuns ?? (
      ev.extra === 'b' || ev.extra === 'lb' ? 0 : ev.runs
    );

    const extraRuns = ev.extraRuns ?? Math.max(0, ev.runs - batterRuns);
    const totalRuns = batterRuns + extraRuns;

    runs += totalRuns;

    let bowlerStat = bowlStats.get(ev.bowler);

    if (!bowlerStat) {
      bowlerStat = {
        name: ev.bowler,
        runs: 0,
        balls: 0,
        wickets: 0,
        maidens: 0,
        current: false,
      };
      bowlStats.set(ev.bowler, bowlerStat);
    }

    const isBye = ev.extra === 'b' || ev.extra === 'lb';
    bowlerStat.runs += isBye ? batterRuns : totalRuns;

    if (ev.legal) {
      legalBalls++;
      bowlerStat.balls++;

      const batter = batStats.get(batterName)!;
      batter.balls++;
      batter.runs += batterRuns;

      if (batterRuns === 4) batter.fours++;
      if (batterRuns === 6) batter.sixes++;
    }

    if (ev.wicket) {
      wickets++;
      bowlerStat.wickets++;

      const dismissed = ev.wicket.out || batterName;
      const dismissedStat = batStats.get(dismissed);

      if (dismissedStat) dismissedStat.out = true;

      const index = strikerStack.indexOf(dismissed);

      if (index >= 0) {
        strikerStack.splice(index, 1);
      } else if (strikerStack.length > 0) {
        strikerStack.shift();
      }

      if (wickets < 10) {
        const next = BATTING_ORDER[wickets + 1] ?? 'Sub';
        strikerStack.unshift(next);
        addBatter(next);
      }

      if (partnerships.length > 0) {
        partnerships[partnerships.length - 1].live = false;
      }
    }

    if (ev.legal && batterRuns % 2 === 1) {
      strikerStack.reverse();
    }

    const pairKey = [
      strikerStack[0] ?? '—',
      strikerStack[1] ?? '—',
    ].sort().join(' & ');

    let partnership = partnerships.find(
      (p) => p.batsmen === pairKey && p.live
    );

    if (!partnership) {
      partnership = {
        batsmen: pairKey,
        runs: 0,
        balls: 0,
        live: true,
      };
      partnerships.push(partnership);
    }

    partnership.runs += totalRuns;

    if (ev.legal) partnership.balls++;

    if (ev.over > 0 && ev.ballInOver === 6 && ev.legal) {
      strikerStack.reverse();
    }

    currentBowler = ev.bowler;
  }

  for (const bowler of bowlStats.values()) {
    bowler.current = bowler.name === currentBowler;
  }

  strikerStack.forEach((name, index) => {
    const batter = batStats.get(name);
    if (batter) batter.onStrike = index === 0;
  });

  const overNum = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;

  const crr = legalBalls
    ? ((runs / legalBalls) * 6).toFixed(2)
    : '0.00';

  const livePartnership = partnerships.find((p) => p.live) ?? {
    batsmen: '—',
    runs: 0,
    balls: 0,
    live: true,
  };

  return {
    battingTeam: 'India',
    runs,
    wickets,
    overs: `${overNum}.${ballsInOver}`,
    ballsThisOver: lastSixBalls(events),
    crr,
    timeline: events.slice(-14).reverse(),
    batStats: [...batStats.values()],
    bowlStats: [...bowlStats.values()],
    partnership: livePartnership,
    partnerships: partnerships.slice(-5).reverse(),
    status: events.length === 0
      ? 'Innings about to begin'
      : 'Match in progress',
  };
}

export function lastSixBalls(events: BallEvent[]): BallEvent[] {
  return events.slice(-6);
}

export function answerFromContext(
  question: string,
  view: MatchStateView
): string {
  const q = question.toLowerCase();

  const top = [...view.batStats].sort(
    (a, b) => b.runs - a.runs
  )[0];

  const topBowler = [...view.bowlStats].sort(
    (a, b) => b.wickets - a.wickets
  )[0];

  if (q.includes('top scorer') || q.includes('most runs')) {
    return top
      ? `${top.name} leads with ${top.runs} runs off ${top.balls} balls, including ${top.fours} fours and ${top.sixes} sixes.`
      : 'No batsman has scored yet in this innings.';
  }

  if (q.includes('wicket')) {
    return `${view.wickets} wickets have fallen so far. ${
      topBowler && topBowler.wickets > 0
        ? `${topBowler.name} has taken ${topBowler.wickets} wickets.`
        : 'The bowlers are still searching for breakthroughs.'
    }`;
  }

  if (q.includes('run rate') || q.includes('crr')) {
    return `The current run rate is ${view.crr}, with ${view.runs} runs after ${view.overs} overs.`;
  }

  if (q.includes('bowling') || q.includes('bowler')) {
    const active = view.bowlStats.find((b) => b.current);

    return active
      ? `${active.name} is bowling right now — ${active.wickets}/${active.runs} from ${Math.floor(active.balls / 6)}.${active.balls % 6} overs.`
      : 'Between overs at the moment.';
  }

  if (q.includes('partnership')) {
    return `The current partnership of ${view.partnership.batsmen} has added ${view.partnership.runs} runs off ${view.partnership.balls} balls.`;
  }

  if (q.includes('summary') || q.includes('so far')) {
    return `India are ${view.runs}/${view.wickets} after ${view.overs} overs at a run rate of ${view.crr}. ${
      top ? `${top.name} top-scores with ${top.runs}.` : ''
    }`;
  }

  if (
    q.includes('four') ||
    q.includes('six') ||
    q.includes('boundary')
  ) {
    const fours = view.batStats.reduce((a, b) => a + b.fours, 0);
    const sixes = view.batStats.reduce((a, b) => a + b.sixes, 0);

    return `The innings has seen ${fours} fours and ${sixes} sixes so far.`;
  }

  return `India sit at ${view.runs}/${view.wickets} after ${view.overs} overs (run rate ${view.crr}).`;
}

export function demoPredictionState(
  matchId: string,
  events: BallEvent[]
): PredictionState {
  void matchId;

  const legal = events.filter((e) => e.legal).length;
  const overNumber = Math.floor(legal / 6) + 1;
  const now = Date.now();
  const locked = legal % 6 >= 3;

  const lastOverRuns = legal >= 6
    ? overRunsOf(events, overNumber - 2)
    : null;

  return {
    overNumber,
    buckets: [
      {
        id: '0-5',
        label: '0–5 runs',
        min: 0,
        max: 5,
        hint: 'Dot balls, tight lines',
      },
      {
        id: '6-10',
        label: '6–10 runs',
        min: 6,
        max: 10,
        hint: 'Steady singles, a boundary',
      },
      {
        id: '11+',
        label: '11+ runs',
        min: 11,
        max: 99,
        hint: 'Big hitting incoming',
      },
    ],
    locked,
    lockTime: now + Math.max(0, (3 - (legal % 6)) * 20000),
    submitted: null,
    lastOverRuns,
    lastOverCorrect: false,
    points: 0,
    streak: 0,
  };
}

function overRunsOf(
  events: BallEvent[],
  overIndex: number
): number {
  return events
    .filter((e) => e.over === overIndex + 1)
    .reduce((total, e) => total + e.runs, 0);
}
