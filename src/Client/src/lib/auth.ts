const KEY = "um.token";

/** Token lives in sessionStorage by default; "Remember me" moves it to localStorage. */
export function getToken(): string | null {
  return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
}
export function setToken(token: string, remember = false) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}
export function clearToken() {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}
