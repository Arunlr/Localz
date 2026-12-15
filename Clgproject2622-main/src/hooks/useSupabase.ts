import { useState, useEffect } from 'react';
import { callServer, hasActiveSupabaseSession } from '../utils/supabase/client';

const DEFAULT_LOCAL_STATS = {
  level: 2,
  xp: 450,
  trustScore: 87,
  totalEarnings: 12450,
  monthlyEarnings: 3200,
  verificationCount: 8,
  streak: 12,
  credits: 450,
};

function getLocalStats(userId: string) {
  try {
    const raw = localStorage.getItem(`locals_user_stats_${userId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LOCAL_STATS;
}

function saveLocalStats(userId: string, stats: any) {
  try {
    localStorage.setItem(`locals_user_stats_${userId}`, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

/**
 * Hook to fetch user stats from the backend
 */
export function useUserStats(userId: string | null) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchStats = async () => {
      try {
        setLoading(true);
        const hasSession = await hasActiveSupabaseSession();
        if (!hasSession || userId === 'demo-user-123') {
          if (!cancelled) {
            setStats(getLocalStats(userId));
            setError(null);
          }
          return;
        }

        const data = await callServer(`/users/${userId}/stats`);
        if (!cancelled) {
          setStats(data.stats);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          // Gracefully fall back to local stats on 401/network errors
          setStats(getLocalStats(userId));
          setError(null);
          if (err?.status !== 401) {
            console.warn('Falling back to local user stats:', err?.message || err);
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStats();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const updateStats = async (newStats: any) => {
    if (!userId) return;

    saveLocalStats(userId, newStats);
    setStats(newStats);

    try {
      const hasSession = await hasActiveSupabaseSession();
      if (!hasSession || userId === 'demo-user-123') {
        return;
      }

      await callServer(`/users/${userId}/stats`, {
        method: 'POST',
        body: JSON.stringify(newStats),
      });
    } catch (err: any) {
      if (err?.status !== 401) {
        console.warn('Could not sync user stats to server, saved locally:', err?.message || err);
      }
    }
  };

  return { stats, loading, error, updateStats };
}

/**
 * Hook to fetch places from the backend
 */
export function usePlaces() {
  const [places, setPlaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        const data = await callServer('/places');
        setPlaces(data.places || []);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        console.warn('Could not fetch places from server:', err?.message || err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, []);

  const savePlace = async (place: any) => {
    try {
      await callServer('/places', {
        method: 'POST',
        body: JSON.stringify(place),
      });
      const data = await callServer('/places');
      setPlaces(data.places || []);
    } catch (err: any) {
      setError(err.message);
      console.warn('Error saving place:', err?.message || err);
    }
  };

  return { places, loading, error, savePlace };
}

/**
 * Hook to submit a verification
 */
export function useVerification() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitVerification = async (verification: {
    placeId: string;
    userId: string;
    photos?: string[];
    rating?: number;
    comments?: string;
    gpsLocation?: { latitude: number; longitude: number };
  }) => {
    try {
      setSubmitting(true);
      setError(null);
      const data = await callServer('/verifications', {
        method: 'POST',
        body: JSON.stringify(verification),
      });
      return data;
    } catch (err: any) {
      setError(err.message);
      console.warn('Error submitting verification:', err?.message || err);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return { submitVerification, submitting, error };
}

/**
 * Hook to fetch user rewards
 */
export function useRewards(userId: string | null) {
  const [rewards, setRewards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchRewards = async () => {
      try {
        setLoading(true);
        const hasSession = await hasActiveSupabaseSession();
        if (!hasSession || userId === 'demo-user-123') {
          if (!cancelled) {
            setRewards([]);
            setError(null);
          }
          return;
        }

        const data = await callServer(`/users/${userId}/rewards`);
        if (!cancelled) {
          setRewards(data.rewards || []);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          setRewards([]);
          setError(null);
          if (err?.status !== 401) {
            console.warn('Could not fetch rewards:', err?.message || err);
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchRewards();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const addReward = async (reward: any) => {
    if (!userId) return;

    try {
      const hasSession = await hasActiveSupabaseSession();
      if (!hasSession || userId === 'demo-user-123') {
        setRewards((prev) => [{ id: `local-${Date.now()}`, ...reward }, ...prev]);
        return;
      }

      await callServer(`/users/${userId}/rewards`, {
        method: 'POST',
        body: JSON.stringify(reward),
      });
      const data = await callServer(`/users/${userId}/rewards`);
      setRewards(data.rewards || []);
    } catch (err: any) {
      console.warn('Could not save reward to server:', err?.message || err);
    }
  };

  return { rewards, loading, error, addReward };
}

/**
 * Hook to fetch leaderboard
 */
export function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const data = await callServer('/leaderboard');
        setLeaderboard(data.leaderboard || []);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        console.warn('Could not fetch leaderboard:', err?.message || err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return { leaderboard, loading, error };
}
