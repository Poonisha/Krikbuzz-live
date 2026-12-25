import type { BallEvent } from '@/types';
import { BOWLERS_AUS } from './demoData';

const BALLS_PER_OVER = 6;
const START_RUNS = 34;
const START_WICKETS = 1;
const START_LEGAL_BALLS = 47;

type Listener = (b: BallEvent) => void;

class DemoEngine extends EventTarget {
  private matches = new Map<string, BallEvent[]>();
  private timers = new Map<string, ReturnType<typeof setInterval>>();
  private seqs = new Map<string, number>();
  private listeners = new Map<string, Set<Listener>>();

  constructor() {
    super();
    const seed = this.seedHistory('demo');
    this.matches.set('demo', seed);
    this.seqs.set('demo', seed.length);
    this.timers.set('demo', setInterval(() => this.ball('demo'), 3200));
  }

  isRunning(matchId = 'demo') {
    return this.timers.has(matchId);
  }

  subscribe(matchId: string, fn: Listener): () => void {
    if (!this.listeners.has(matchId)) this.listeners.set(matchId, new Set());
    this.listeners.get(matchId)!.add(fn);
    return () => this.listeners.get(matchId)!.delete(fn);
  }

  replayHistory(matchId: string): BallEvent[] {
    return [...(this.matches.get(matchId) ?? [])];
  }

  getAllBalls(matchId: string): BallEvent[] {
    return this.matches.get(matchId) ?? [];
  }

  ballCount(matchId: string) {
    return (this.matches.get(matchId) ?? []).length;
  }

  start(matchId = 'demo') {
    if (this.timers.has(matchId)) return;
    this.timers.set(matchId, setInterval(() => this.ball(matchId), 3200));
    this.emitState();
  }

  stop(matchId = 'demo') {
    const t = this.timers.get(matchId);
    if (t) {
      clearInterval(t);
      this.timers.delete(matchId);
    }
    this.emitState();
  }

  singleBall(matchId = 'demo') {
    this.ball(matchId);
  }

  private emitState() {
    this.dispatchEvent(new CustomEvent('statechange'));
  }

  private seedHistory(matchId: string): BallEvent[] {
    return this.buildSeed(matchId, Date.now() - 1000 * 60 * 90);
  }

  private buildSeed(matchId: string, ts: number): BallEvent[] {
    const events: BallEvent[] = [];
    let runs = 0;
    let wickets = 0;
    let legal = 0;
    let bowlerIdx = 0;
    let t = ts;
    while (legal < START_LEGAL_BALLS || runs < START_RUNS) {
      const over = Math.floor(legal / 6) + 1;
      const ballInOver = (legal % 6) + 1;
      const bowler = BOWLERS_AUS[bowlerIdx % BOWLERS_AUS.length];
      const ev = this.makeBall(matchId, over, ballInOver, bowler, t);
      events.push(ev);
      if (ev.legal) {
        legal += 1;
        runs += ev.runs;
        if (ev.wicket) wickets += 1;
        if (ev.ballInOver === 6) bowlerIdx += 1;
      }
      t += 22000;
      if (events.length > 400) break;
    }
    return events;
  }

  private ball(matchId: string) {
    const events = this.matches.get(matchId) ?? [];
    const legal = events.filter((e) => e.legal).length;
    const last = events[events.length - 1];
    let bowlerIdx = last ? BOWLERS_AUS.indexOf(last.bowler) : 0;
    if (last && last.ballInOver === BALLS_PER_OVER) bowlerIdx += 1;
    const over = Math.floor(legal / 6) + 1;
    const ballInOver = (legal % 6) + 1;
    const bowler = BOWLERS_AUS[Math.max(0, bowlerIdx) % BOWLERS_AUS.length];
    const ev = this.makeBall(matchId, over, ballInOver, bowler, Date.now());
    this.push(matchId, ev);
  }

  private makeBall(matchId: string, over: number, ballInOver: number, bowler: string, ts: number): BallEvent {
    void matchId;
    const r = Math.random();
    const striker = ['S Gill', 'V Kohli'][Math.floor(Math.random() * 2)];
    let runs = 0;
    let extra: BallEvent['extra'] = null;
    let wicket: BallEvent['wicket'] = null;
    let legal = true;
    let boundary: BallEvent['boundary'] = null;

    if (r < 0.30) runs = 0;
    else if (r < 0.62) runs = 1;
    else if (r < 0.74) runs = 2;
    else if (r < 0.79) runs = 3;
    else if (r < 0.92) { runs = 4; boundary = 4; }
    else { runs = 6; boundary = 6; }

    const wk = Math.random();
    if (wk < 0.045 && legal) {
      const hows = ['caught at deep midwicket', 'bowled through the gate', 'lbw on the back foot', 'edged behind to the keeper'];
      wicket = { how: hows[Math.floor(Math.random() * hows.length)], out: striker };
      runs = 0;
      boundary = null;
    } else if (wk > 0.965) {
      extra = 'wd';
      legal = false;
      runs = 0;
      boundary = null;
    }

    const commentary = wicket
      ? `WICKET! ${wicket.out} ${wicket.how}. Massive blow — ${bowler} strikes.`
      : boundary === 6
        ? `SIX! Launched over the cow corner — the crowd is on its feet.`
        : boundary === 4
          ? `FOUR! Crisp through the covers, no chance for the sweeper.`
          : extra === 'wd'
            ? `Wide down the leg side from ${bowler}.`
            : runs === 0
              ? `${bowler} nails the length, dot ball — good pressure building.`
              : `Worked away for ${runs} into the gap, quick single-running.`;

    return {
      seq: over * 1000 + ballInOver * 10 + Math.floor(Math.random() * 9),
      key: `demo-${over}-${ballInOver}-${ts}`,
      over,
      ballInOver,
      legal,
      runs,
      extra,
      wicket,
      boundary,
      batsman: striker,
      bowler,
      commentary,
      ts,
    };
  }

  private push(matchId: string, ev: BallEvent) {
    const list = this.matches.get(matchId) ?? [];
    list.push(ev);
    this.matches.set(matchId, list.slice(-500));
    this.listeners.get(matchId)?.forEach((fn) => fn(ev));
  }
}

export const demoEngine = new DemoEngine();
