
import { useEffect, useState, useRef } from 'react';
import { demoEngine } from '@/demo/engine';
import type { BallEvent } from '@/types';

const WS_BASE =
  import.meta.env.VITE_WS_URL ?? 'ws://localhost:8080/ws';

/** Attaches a stable event listener and cleans it up correctly. */
export function useListener<E extends Event>(
  target: EventTarget,
  type: string,
  handler: (e: E) => void
) {
  const saved = useRef(handler);

  useEffect(() => {
    saved.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (event: Event) => {
      saved.current(event as E);
    };

    target.addEventListener(type, listener);

    return () => {
      target.removeEventListener(type, listener);
    };
  }, [target, type]);
}

/** Converts Spring Boot ball messages into frontend BallEvent format. */
function convertBall(data: any, matchId: string): BallEvent | null {
  if (!data || data.seq === undefined) return null;

  const seq = Number(data.seq);

  const batterRuns = Number(
    data.batterRuns ?? data.runs ?? 0
  );

  const extraRuns = Number(data.extraRuns ?? 0);

  const totalRuns = batterRuns + extraRuns;

  const extraType = String(
    data.extraType ?? ''
  ).toUpperCase();

  let extra: BallEvent['extra'] = null;

  if (extraType === 'WIDE' || extraType === 'WD') {
    extra = 'wd';
  } else if (
    extraType === 'NO_BALL' ||
    extraType === 'NOBALL' ||
    extraType === 'NB'
  ) {
    extra = 'nb';
  } else if (
    extraType === 'BYE' ||
    extraType === 'B'
  ) {
    extra = 'b';
  } else if (
    extraType === 'LEG_BYE' ||
    extraType === 'LB'
  ) {
    extra = 'lb';
  }

  const isWicket =
    data.wicket === true ||
    (typeof data.wicket === 'object' &&
      data.wicket !== null);

  const createdAt = data.createdAt ?? data.ts;

  const timestamp = createdAt
    ? new Date(createdAt).getTime()
    : Date.now();

  return {
    seq,
    key: `${matchId}-${seq}`,

    over: Number(
      data.over ?? data.overNumber ?? 1
    ),

    ballInOver: Number(
      data.ball ?? data.ballInOver ?? 1
    ),

    legal: Boolean(data.legal),

    runs: totalRuns,
    batterRuns,
    extraRuns,
    extra,

    wicket: isWicket
      ? {
          how:
            typeof data.wicket === 'object'
              ? data.wicket.how ?? 'out'
              : 'out',

          out:
            typeof data.wicket === 'object'
              ? data.wicket.out ??
                data.batter ??
                data.batsman ??
                'Batter'
              : data.batter ??
                data.batsman ??
                'Batter',
        }
      : null,

    boundary:
      batterRuns === 4
        ? 4
        : batterRuns === 6
          ? 6
          : null,

    batsman:
      data.batter ??
      data.batsman ??
      'Unknown',

    bowler: data.bowler ?? 'Unknown',

    commentary:
      data.commentary ?? 'Ball delivered.',

    ts: Number.isFinite(timestamp)
      ? timestamp
      : Date.now(),
  };
}

/** Subscribes to live match updates. */
export function useMatchFeed(
  matchId: string,
  paused = false
) {
  const [balls, setBalls] = useState<BallEvent[]>([]);
  const [live, setLive] = useState(false);

  const [status, setStatus] = useState<
    'connecting' | 'live' | 'demo' | 'offline'
  >('connecting');

  useEffect(() => {
    let closed = false;
    let fallbackStarted = false;

    let socket: WebSocket | null = null;

    let detachDemo: (() => void) | null = null;

    const seen = new Set<string>();

    setBalls([]);
    setLive(false);
    setStatus('connecting');

    const applyBall = (ball: BallEvent) => {
      if (!ball || seen.has(ball.key)) return;

      seen.add(ball.key);

      setBalls((previous) =>
        [...previous, ball]
          .sort((a, b) => a.seq - b.seq)
          .slice(-400)
      );
    };

    const connectDemo = () => {
      if (closed || fallbackStarted) return;

      fallbackStarted = true;

      detachDemo = demoEngine.subscribe(
        matchId,
        applyBall
      );

      demoEngine
        .replayHistory(matchId)
        .forEach(applyBall);

      setStatus('demo');

      setLive(
        demoEngine.isRunning(matchId) && !paused
      );
    };

    try {
      const url =
        `${WS_BASE}?matchId=${encodeURIComponent(matchId)}&since=0`;

      socket = new WebSocket(url);

      socket.onopen = () => {
        if (closed) {
          socket?.close();
          return;
        }

        setStatus('live');
        setLive(!paused);

        console.log(
          'Connected to Krikbuzz WebSocket:',
          url
        );
      };

      socket.onmessage = (event) => {
        if (closed) return;

        try {
          const data = JSON.parse(
            String(event.data)
          );

          if (Array.isArray(data)) {
            data.forEach((item) => {
              const ball = convertBall(
                item,
                matchId
              );

              if (ball) applyBall(ball);
            });
          } else if (Array.isArray(data?.balls)) {
            data.balls.forEach((item: any) => {
              const ball = convertBall(
                item,
                matchId
              );

              if (ball) applyBall(ball);
            });
          } else if (
            data?.type === 'ball' ||
            data?.seq !== undefined
          ) {
            const ball = convertBall(
              data,
              matchId
            );

            if (ball) applyBall(ball);
          }
        } catch (error) {
          console.error(
            'Invalid WebSocket message:',
            error
          );
        }
      };

      socket.onerror = () => {
        if (!closed) {
          console.error(
            'Krikbuzz WebSocket connection error.'
          );

          connectDemo();
        }
      };

      socket.onclose = () => {
        if (!closed) {
          console.warn(
            'Krikbuzz WebSocket disconnected.'
          );

          connectDemo();
        }
      };
    } catch (error) {
      console.error(
        'WebSocket connection failed:',
        error
      );

      connectDemo();
    }

    return () => {
      closed = true;

      if (
        socket?.readyState === WebSocket.OPEN
      ) {
        socket.close();
      }

      detachDemo?.();
    };
  }, [matchId]);

  useEffect(() => {
    if (status === 'demo') {
      setLive(
        demoEngine.isRunning(matchId) && !paused
      );
    } else if (status === 'live') {
      setLive(!paused);
    }
  }, [status, paused, matchId]);

  return {
    balls,
    live,
    status,
  };
}

/** Displays the online fan count. Currently uses demo data. */
export function useOnlineCount() {
  const [count, setCount] = useState(1843);

  useEffect(() => {
    const id = setInterval(() => {
      setCount((current) =>
        Math.max(
          1200,
          current +
            Math.floor(Math.random() * 21) -
            10
        )
      );
    }, 5000);

    return () => clearInterval(id);
  }, []);

  return count;
}

/** Displays AI commentary with a typewriter effect. */
export function useTypewriter(
  text: string,
  speed = 14
) {
  const [output, setOutput] = useState('');

  const full = useRef(text);

  full.current = text;

  useEffect(() => {
    setOutput('');

    let index = 0;

    const id = setInterval(() => {
      index += 2;

      setOutput(
        full.current.slice(0, index)
      );

      if (index >= full.current.length) {
        clearInterval(id);
      }
    }, speed);

    return () => clearInterval(id);
  }, [text, speed]);

  return output;
}
