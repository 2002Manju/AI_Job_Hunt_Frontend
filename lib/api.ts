export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

/**
 * Attach the login token to requests sent to this application's backend.
 * Pages currently make direct fetch calls, so installing this once in the
 * shared API module keeps authenticated production requests consistent while
 * leaving third-party requests untouched.
 */
if (typeof window !== 'undefined') {
  type PatchedWindow = Window & { __aiJobHuntFetchPatched?: boolean };
  const patchedWindow = window as PatchedWindow;

  if (!patchedWindow.__aiJobHuntFetchPatched) {
    const originalFetch = window.fetch.bind(window);

    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const requestUrl = typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

      if (!requestUrl.startsWith(API_BASE_URL)) {
        return originalFetch(input, init);
      }

      const token = window.localStorage.getItem('auth_token');
      if (!token) {
        return originalFetch(input, init);
      }

      const headers = new Headers(
        init?.headers ?? (input instanceof Request ? input.headers : undefined)
      );
      if (!headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      return originalFetch(input, { ...init, headers });
    };

    patchedWindow.__aiJobHuntFetchPatched = true;
  }
}
