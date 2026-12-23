import { useAuthStore } from '@/features/auth/store/auth.store';
import type { SpotifyTokens } from '@/features/auth/types';
import { songsKeys } from '@/features/songs/api/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import {
  CodeChallengeMethod,
  makeRedirectUri,
  useAuthRequest,
} from 'expo-auth-session';
import Constants from 'expo-constants';
import { useCallback, useEffect, useRef } from 'react';
import { Alert } from 'react-native';

const CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID!;
const APP_SCHEME = Constants.expoConfig?.scheme as string;

const SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-top-read',
  'user-library-read',
  'playlist-read-private',
  'user-read-recently-played',
  'user-read-playback-state',
] as const;

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

interface UseSpotifyAuthReturn {
  login: () => Promise<void>;
  getValidToken: () => Promise<string | null>;
  isReady: boolean;
}

export function useSpotifyAuth(): UseSpotifyAuthReturn {
  const queryClient = useQueryClient();
  const {
    setSpotifyTokens,
    spotifyAccessToken,
    spotifyRefreshToken,
    isSpotifyTokenExpired,
  } = useAuthStore();

  const redirectUri = makeRedirectUri({ scheme: APP_SCHEME, path: 'callback' });

  const [request, response, promptAsync] = useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: [...SCOPES],
      usePKCE: true,
      redirectUri,
      responseType: 'code',
      // força nova aprovação para garantir o escopo user-read-recently-played
      extraParams: { show_dialog: 'true' },
      codeChallengeMethod: CodeChallengeMethod.S256,
    },
    discovery
  );

  const exchangedCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (response?.type !== 'success') {
      if (response?.type === 'error') {
        console.warn('[spotify-auth] auth error', response.error);
        Alert.alert('Spotify', 'Não foi possível conectar ao Spotify. Tente novamente.');
      }
      return;
    }

    const code = response.params?.code;
    const codeVerifier = request?.codeVerifier;
    if (!code || !codeVerifier) return;
    if (exchangedCodeRef.current === code) return;

    exchangedCodeRef.current = code;
    void exchangeCode(code, codeVerifier).catch((e) => {
      console.warn('[spotify-auth] token exchange failed', e);
      exchangedCodeRef.current = null;
      Alert.alert('Spotify', 'Conectamos sua conta, mas não foi possível finalizar. Tente novamente.');
    });
  }, [response, request?.codeVerifier]);

  async function exchangeCode(code: string, codeVerifier: string): Promise<void> {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: CLIENT_ID,
        code_verifier: codeVerifier,
      }).toString(),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Token exchange failed: ${res.status} ${body}`);
    }

    const data = await res.json();
    if (!data?.access_token || !data?.refresh_token) {
      throw new Error('Token exchange missing access/refresh token');
    }
    setSpotifyTokens({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      expiresAt: Date.now() + data.expires_in * 1000,
    });
    await queryClient.invalidateQueries({ queryKey: songsKeys.recentlyPlayed });
  }

  async function refreshAccessToken(token: string): Promise<SpotifyTokens> {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: token,
        client_id: CLIENT_ID,
      }).toString(),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Token refresh failed: ${res.status} ${body}`);
    }

    const data = await res.json();
    const tokens: SpotifyTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? token,
      expiresIn: data.expires_in,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    setSpotifyTokens(tokens);
    return tokens;
  }

  const getValidToken = useCallback(async (): Promise<string | null> => {
    if (!spotifyAccessToken || !spotifyRefreshToken) return null;

    if (isSpotifyTokenExpired()) {
      try {
        const refreshed = await refreshAccessToken(spotifyRefreshToken);
        return refreshed.accessToken;
      } catch (e) {
        console.warn('[spotify-auth] refresh failed', e);
        return null;
      }
    }

    return spotifyAccessToken;
  }, [spotifyAccessToken, spotifyRefreshToken, isSpotifyTokenExpired]);

  const login = useCallback(async () => {
    if (!request) {
      Alert.alert('Spotify', 'Configuração do Spotify indisponível no momento.');
      return;
    }
    exchangedCodeRef.current = null;
    const result = await promptAsync();

    if (result.type === 'success') {
      const code = result.params?.code;
      const codeVerifier = request.codeVerifier;
      if (code && codeVerifier && exchangedCodeRef.current !== code) {
        exchangedCodeRef.current = code;
        try {
          await exchangeCode(code, codeVerifier);
        } catch (e) {
          console.warn('[spotify-auth] token exchange failed', e);
          exchangedCodeRef.current = null;
          Alert.alert('Spotify', 'Conectamos sua conta, mas não foi possível finalizar. Tente novamente.');
        }
      }
      return;
    }

    if (result.type === 'error') {
      console.warn('[spotify-auth] prompt error', result.error);
      Alert.alert('Spotify', 'Não foi possível abrir a conexão com o Spotify.');
    }
    // dismiss/cancel: usuário cancelou; sem alerta
  }, [promptAsync, request]);

  return { login, getValidToken, isReady: !!request };
}
