const SESSION_KEY = "opspilot.session-token";

let accessToken: string | null = null;

export const authToken = {
  get() {
    if (accessToken) return accessToken;
    accessToken = sessionStorage.getItem(SESSION_KEY);
    return accessToken;
  },
  set(token: string) {
    accessToken = token;
    sessionStorage.setItem(SESSION_KEY, token);
  },
  clear() {
    accessToken = null;
    sessionStorage.removeItem(SESSION_KEY);
  },
};
