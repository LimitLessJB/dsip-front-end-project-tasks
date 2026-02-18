import { API_BASE_URL } from "../lib/api";

/**
 * Redirects the current tab to the backend Google OAuth URL.
 * User signs in on accounts.google.com in the same tab, then the backend
 * redirects back to the frontend /auth/callback route.
 */
export const redirectToGoogleLogin = (): void => {
  window.location.href = `${API_BASE_URL}/oauth2/authorization/google`;
};
