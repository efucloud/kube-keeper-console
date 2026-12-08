import { nanoid } from 'nanoid';
import type { OidcConfig } from '@/services/common.d';
import { deleteToken } from '@/utils/global';

const authConfigCacheKey = 'kk-auth-config';
const authConfigCacheDuration = 30_000;
let authConfigPromise: Promise<OidcConfig> | undefined;
let authRedirectPromise: Promise<void> | undefined;

const isAuthPage = () => {
  const { pathname } = window.location;
  return (
    pathname.startsWith('/login') || pathname.startsWith('/oauth/callback')
  );
};

const getCachedAuthConfig = () => {
  try {
    const cached = JSON.parse(
      sessionStorage.getItem(authConfigCacheKey) || '{}',
    );
    if (
      typeof cached.enable === 'boolean' &&
      typeof cached.cachedAt === 'number' &&
      Date.now() - cached.cachedAt < authConfigCacheDuration
    ) {
      return {
        enable: cached.enable,
        issuer: cached.issuer || '',
        clientId: cached.clientId || '',
      } as OidcConfig;
    }
  } catch {
    sessionStorage.removeItem(authConfigCacheKey);
  }
  return undefined;
};

const cacheAuthConfig = (config: OidcConfig) => {
  sessionStorage.setItem(
    authConfigCacheKey,
    JSON.stringify({
      ...config,
      cachedAt: Date.now(),
    }),
  );
};

export const getAuthConfig = async () => {
  const cached = getCachedAuthConfig();
  if (cached) {
    return cached;
  }
  if (!authConfigPromise) {
    authConfigPromise = fetch('/api/v1/oauth-info', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to get auth config: ${response.status}`);
        }
        const payload = await response.json();
        const config = (payload?.data || payload) as OidcConfig;
        if (typeof config?.enable !== 'boolean') {
          throw new Error('Invalid auth config response');
        }
        cacheAuthConfig(config);
        return config;
      })
      .finally(() => {
        authConfigPromise = undefined;
      });
  }
  return authConfigPromise;
};

export const buildOidcAuthorizeUrl = (config: OidcConfig) => {
  const redirectUri = `${window.location.origin}/oauth/callback`;
  const state = nanoid(20);

  return (
    `${config.issuer.replace(/\/$/, '')}/oauth/authorize` +
    `?redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&client_id=${encodeURIComponent(config.clientId)}` +
    `&response_type=code&state=${state}`
  );
};

export const getLoginEntryUrl = async () => {
  const config = await getAuthConfig();
  return config.enable ? buildOidcAuthorizeUrl(config) : '/login';
};

export const redirectToAuth = async () => {
  if (isAuthPage()) {
    return;
  }
  if (!authRedirectPromise) {
    authRedirectPromise = (async () => {
      deleteToken();
      let target = '/login';
      try {
        target = await getLoginEntryUrl();
      } catch {
        target = '/login';
      }
      window.location.replace(target);
    })();
  }
  return authRedirectPromise;
};
