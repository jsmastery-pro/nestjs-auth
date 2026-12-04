// Talks to the NestJS API in ../backend.
//
// Every request uses `credentials: "include"`, so the browser sends the
// httpOnly session cookie with it (and stores the one /auth/signin sets).
// The frontend never reads or stores the session itself.

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  createdAt: string;
  updatedAt: string;
};

// The API's two response shapes (see backend/src/common).
type SuccessBody<T> = {
  success: true;
  statusCode: number;
  message: string;
  data: T;
};

type ErrorBody = {
  success: false;
  statusCode: number;
  message: string;
  errors?: string[];
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown } = {},
): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      headers:
        options.body === undefined
          ? undefined
          : { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Is the API running?");
  }

  const json = (await res.json().catch(() => null)) as
    | SuccessBody<T>
    | ErrorBody
    | null;

  if (!res.ok || !json || !json.success) {
    const body = json && !json.success ? json : null;
    // Validation errors carry the field messages in `errors`.
    const message =
      body?.errors?.[0] ?? body?.message ?? "Something went wrong. Try again.";
    throw new ApiError(res.status, message);
  }

  return json.data;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body });

type MessageResponse = { message: string };

export const authApi = {
  signUp: (body: { name: string; email: string; password: string }) =>
    post<User>("/auth/signup", body),

  verifyEmail: (token: string) =>
    post<MessageResponse>("/auth/verify", { token }),

  resendVerification: (email: string) =>
    post<MessageResponse>("/auth/resend-verification", { email }),

  signIn: (body: { email: string; password: string }) =>
    post<{ user: User }>("/auth/signin", body),

  signOut: () => post<MessageResponse>("/auth/signout"),

  me: () => request<{ user: User }>("/auth/me"),

  forgotPassword: (email: string) =>
    post<MessageResponse>("/auth/forgot-password", { email }),

  resetPassword: (body: { token: string; password: string }) =>
    post<MessageResponse>("/auth/reset-password", body),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    post<MessageResponse>("/auth/change-password", body),
};

export function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Try again.";
}
