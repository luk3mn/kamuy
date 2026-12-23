import { useAuthStore } from '@/features/auth/store/auth.store';
import { dateKey } from '@/lib/date';
import { firestore, userRef } from '@/lib/firestore';
import { getAuth, onAuthStateChanged, type User } from '@react-native-firebase/auth';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createProgression, effectiveStreak, normalizeProgression, rankFor } from './progression';
import type { UserDoc } from './types';
import { EMPTY_ATTRIBUTES } from './types';

type LevelUp = { level: number; rankTitle: string };

interface PlayerContextValue {
  uid: string | null;
  data: UserDoc | null;
  loading: boolean;
  offline: boolean;
  error: string | null;
  levelUp: LevelUp | null;
  clearLevelUp: () => void;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

function defaultUserDoc(user: User): UserDoc {
  return {
    profile: {
      displayName: user.displayName ?? 'Herói',
      email: user.email ?? '',
      avatarUrl: user.photoURL ?? null,
      createdAt: firestore.serverTimestamp(),
      onboarded: false,
    },
    progression: createProgression(),
    attributes: { ...EMPTY_ATTRIBUTES },
    streak: { currentStreak: 0, bestStreak: 0, lastActiveDate: null },
    stats: { proofsCount: 0 },
    powerUpsToday: { date: dateKey(), count: 0 },
    spotifyIntegration: { isConnected: false, spotifyUserId: null, refreshToken: null },
    currentMood: null,
    settings: { theme: 'dark', reminders: true },
  };
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null>(getAuth().currentUser?.uid ?? null);
  const [data, setData] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [levelUp, setLevelUp] = useState<LevelUp | null>(null);
  const previousLevel = useRef<number | null>(null);
  const creating = useRef(false);

  const isSpotifyConnected = useAuthStore((s) => s.isSpotifyConnected);
  const spotifyRefreshToken = useAuthStore((s) => s.spotifyRefreshToken);

  useEffect(() => {
    return onAuthStateChanged(getAuth(), (user) => {
      previousLevel.current = null;
      creating.current = false;
      setUid(user?.uid ?? null);
      if (!user) {
        setData(null);
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!uid) return;

    setLoading(true);
    const ref = userRef(uid);

    const unsubscribe = firestore.onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snapshot) => {
        setOffline(snapshot.metadata.fromCache);
        setError(null);

        if (!snapshot.exists()) {
          // After clearing local app data, the first snapshot can be a cache miss
          // even though the document exists on the server. Wait for a server
          // snapshot before creating defaults, otherwise we'd overwrite real data.
          if (snapshot.metadata.fromCache) return;
          if (creating.current) return;
          creating.current = true;
          const user = getAuth().currentUser;
          if (user) {
            firestore
              .setDoc(ref, defaultUserDoc(user), { merge: true })
              .then(() => {
                creating.current = false;
              })
              .catch((e) => {
                creating.current = false;
                setError(e instanceof Error ? e.message : 'Falha ao criar perfil');
              });
          }
          return;
        }

        const raw = snapshot.data();
        if (!raw) return;
        const next = raw as UserDoc;
        const normalized = normalizeProgression(next.progression ?? createProgression());
        const base = normalized ? { ...next, progression: normalized } : next;
        const shownStreak = effectiveStreak(base.streak);
        const doc = shownStreak === (base.streak?.currentStreak ?? 0)
          ? base
          : { ...base, streak: { ...base.streak, currentStreak: shownStreak } };

        if (normalized) {
          firestore.updateDoc(ref, { progression: normalized }).catch(() => undefined);
        }
        if ((base.streak?.currentStreak ?? 0) !== shownStreak) {
          firestore.updateDoc(ref, { 'streak.currentStreak': shownStreak }).catch(() => undefined);
        }

        if (
          previousLevel.current !== null &&
          doc.progression.level > previousLevel.current
        ) {
          setLevelUp({
            level: doc.progression.level,
            rankTitle: rankFor(doc.progression.level),
          });
        }
        previousLevel.current = doc.progression.level;
        setData(doc);
        setLoading(false);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid]);

  // Keep the Spotify connection reflected on the profile document.
  useEffect(() => {
    if (!uid || !data) return;
    const current = data.spotifyIntegration;
    if (current?.isConnected === isSpotifyConnected && current?.refreshToken === (spotifyRefreshToken ?? null)) {
      return;
    }
    firestore
      .updateDoc(userRef(uid), {
        spotifyIntegration: {
          isConnected: isSpotifyConnected,
          spotifyUserId: current?.spotifyUserId ?? null,
          refreshToken: spotifyRefreshToken ?? null,
          lastSyncedAt: new Date().toISOString(),
        },
      })
      .catch(() => undefined);
  }, [uid, data, isSpotifyConnected, spotifyRefreshToken]);

  return (
    <PlayerContext.Provider
      value={{
        uid,
        data,
        loading,
        offline,
        error,
        levelUp,
        clearLevelUp: () => setLevelUp(null),
      }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be used within PlayerProvider');
  return context;
}

/** Returns the signed-in player document, or null while it loads. */
export function usePlayerDoc(): UserDoc | null {
  return usePlayer().data;
}
