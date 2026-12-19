const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email or password is incorrect",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try logging in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Try logging in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters",
  INVALID_EMAIL: "Enter a valid email address",
};

export function authErrorMessage(error: { code?: string; message?: string }, fallback: string) {
  return (error.code && MESSAGES[error.code]) || error.message || fallback;
}

export const DEMO_ACCOUNTS = {
  user: { email: "demo.user@khayal.art", password: "Viewer123", label: "Demo explorer" },
  artist: { email: "demo.nadia@khayal.art", password: "Painter123", label: "Demo artist" },
  studio: { email: "demo.artist@khayal.art", password: "Artist123", label: "Demo studio" },
} as const;

const DEMO_EMAILS = new Set<string>(Object.values(DEMO_ACCOUNTS).map((account) => account.email));
export const isDemoEmail = (email: string | null | undefined) => Boolean(email && DEMO_EMAILS.has(email));
