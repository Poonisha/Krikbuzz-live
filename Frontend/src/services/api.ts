
import axios from 'axios';

import type {
  MatchSummary,
  LeaderboardRow,
  BallEvent,
  SimAction,
  SimStatus,
  AskAnswer,
} from '@/types';

import {
  demoMatches,
  demoLeaderboard,
  computeScore,
  answerFromContext,
} from '@/demo/demoData';

import { demoEngine } from '@/demo/engine';

const TOKEN_KEY = 'krikbuzz.token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? 'http://localhost:8080/api',
  timeout: 90000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the correct JWT token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const apiOrDemo = {

  async health(): Promise<string> {
    const res = await api.get('/health');
    return res.data?.status ?? 'ok';
  },

  async matches(): Promise<MatchSummary[]> {
    try {
      const res = await api.get<MatchSummary[]>('/matches');

      if (Array.isArray(res.data) && res.data.length) {
        return res.data;
      }
    } catch (error) {
      console.error('Matches API error:', error);
    }

    return demoMatches;
  },

  async submitPrediction(
    matchId: string,
    bucket: string,
    innings = 1,
    over = 1
  ): Promise<{ ok: boolean; points?: number; error?: string }> {
    try {
      const res = await api.post(
        `/matches/${encodeURIComponent(matchId)}/predictions`,
        {
          innings,
          over,
          bucket,
        }
      );

      return {
        ok: true,
        points: res.data?.points,
      };

    } catch (err) {
      return {
        ok: false,
        error: axiosErrorMsg(
          err,
          'Prediction service unavailable. Try again.'
        ),
      };
    }
  },

  async leaderboard(matchId: string): Promise<LeaderboardRow[]> {
    const res = await api.get(
      `/matches/${encodeURIComponent(matchId)}/leaderboard`
    );

    if (!Array.isArray(res.data)) {
      throw new Error('Invalid leaderboard response');
    }

    return res.data.map((row: any, index: number) => ({
      userId: row.email ?? `fan-${index}`,
      username: row.username ?? row.email?.split('@')[0] ?? 'Fan',
      avatar: '🏏',
      rank: index + 1,
      correct: row.correct ?? 0,
      total: row.total ?? 0,
      points: row.points ?? 0,
      trend: undefined,
      isCurrentUser: false,
    }));
  },

  async sendChat(
    matchId: string,
    text: string
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await api.post(
        `/matches/${encodeURIComponent(matchId)}/chat`,
        { text }
      );

      return { ok: true };

    } catch (err) {
      const status = axiosStatus(err);

      if (status === 429) {
        return {
          ok: false,
          error: 'You are sending messages too quickly. Try again shortly.',
        };
      }

      if (status === 422) {
        return {
          ok: false,
          error: 'Your message was held by chat moderation.',
        };
      }

      return {
        ok: false,
        error: axiosErrorMsg(err, 'Could not reach the chat service.'),
      };
    }
  },

  async askMatch(
    matchId: string,
    question: string
  ): Promise<AskAnswer> {
    const res = await api.post<AskAnswer>(
      `/matches/${encodeURIComponent(matchId)}/ask`,
      { question }
    );

    if (!res.data?.answer) {
      throw new Error('Match assistant returned an empty answer');
    }

    return res.data;
  },

  async simulate(
    matchId: string,
    action: SimAction
  ): Promise<SimStatus> {
    try {
      const res = await api.post<SimStatus>(
        `/matches/${encodeURIComponent(matchId)}/simulate`,
        { action }
      );

      return res.data;

    } catch (err) {
      console.error('Simulation API error:', err);

      if (action === 'start') {
        demoEngine.start(matchId);
      } else if (action === 'stop') {
        demoEngine.stop(matchId);
      } else {
        demoEngine.singleBall(matchId);
      }

      return {
        running: demoEngine.isRunning(matchId),
        mode: 'demo',
        balls: demoEngine.ballCount(matchId),
      };
    }
  },

  async ballsSince(
    matchId: string,
    since: number
  ): Promise<BallEvent[]> {
    const res = await api.get(
      `/matches/${encodeURIComponent(matchId)}/balls`,
      { params: { since } }
    );

    const data = res.data?.balls ?? res.data;

    return Array.isArray(data) ? data : [];
  },
};

export function axiosErrorMsg(
  err: unknown,
  fallback: string
): string {
  const status = axiosStatus(err);

  if (status === 401) return 'Please log in again.';
  if (status === 403) return 'You do not have permission for this action.';
  if (status === 422) return 'Your message was blocked by moderation.';
  if (status === 429) return 'Too many attempts. Try again shortly.';
  if (status && status >= 500) return 'Server error. Please try again.';

  return fallback;
}

function axiosStatus(err: unknown): number | null {
  return axios.isAxiosError(err)
    ? err.response?.status ?? null
    : null;
}

// Local demo answer helper.
function localAnswer(question: string): string {
  return answerFromContext(
    question,
    computeScore(demoEngine.getAllBalls('demo'))
  );
}
