const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

let accessToken: string | null = null;
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * Custom fetch wrapper that automatically handles Bearer token attachment
 * and attempts token rotation on 401 Unauthorized errors.
 */
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  // Prepare headers
  const headers = new Headers(options.headers || {});

  // Attach Access Token if available
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  // Set default Content-Type if not uploading files
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
  };

  try {
    let response = await fetch(url, fetchOptions);

    // If 401 Unauthorized and we are not already refreshing the token
    if (response.status === 401 && !endpoint.includes('/api/auth/refresh')) {
      if (isRefreshing) {
        // Queue this request until token is refreshed
        return new Promise<Response>((resolve) => {
          subscribeTokenRefresh((newToken) => {
            headers.set('Authorization', `Bearer ${newToken}`);
            resolve(fetch(url, fetchOptions));
          });
        });
      }

      isRefreshing = true;

      try {
        // Request token rotation via httpOnly refresh cookie
        const refreshRes = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          // Send credentials (cookies) to Express backend
          credentials: 'include' as RequestCredentials,
        });

        const refreshData = await refreshRes.json();

        if (refreshData.success && refreshData.accessToken) {
          accessToken = refreshData.accessToken;
          isRefreshing = false;
          onRefreshed(refreshData.accessToken);

          // Retry original request with the new token
          headers.set('Authorization', `Bearer ${accessToken}`);
          response = await fetch(url, fetchOptions);
        } else {
          // Refresh failed, user is logged out
          accessToken = null;
          isRefreshing = false;
          if (typeof window !== 'undefined') {
            localStorage.removeItem('user');
            // Do not force redirect immediately to prevent loop during SSR, 
            // but clear local session.
          }
        }
      } catch (err) {
        console.error('Failed to refresh token:', err);
        isRefreshing = false;
        accessToken = null;
      }
    }

    return response;
  } catch (error) {
    console.error('API Fetch error:', error);
    throw error;
  }
}
