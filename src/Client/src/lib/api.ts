import { toast } from "sonner";
import { clearToken, getToken } from "@/lib/auth";
import { queryClient } from "@/lib/queryClient";
import { router } from "@/router";
import { getUniqIdValue } from "@/lib/utils";

export class ApiError extends Error {
  status: number;
  detail: string;
  errors?: Record<string, string[]>;
  constructor(status: number, detail: string, errors?: Record<string, string[]>) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.errors = errors;
  }
}

type ProblemDetails = {
  status?: number;
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
};

const SESSION_ENDED = "Your session has ended. Please log in again.";

/** Called on a 401 from any non-auth route (§1.1, §6.2). */
export function handleSessionEnded(message: string = SESSION_ENDED) {
  if (!getToken()) return; // already logged out (e.g. several in-flight requests failed together)
  clearToken();
  queryClient.clear();
  void router.navigate({ to: "/login" });
  toast.error(message, { id: getUniqIdValue() });
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`/api${path}`, { ...init, headers });
  if (res.ok) {
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  let problem: ProblemDetails = {};
  try {
    problem = (await res.json()) as ProblemDetails;
  } catch {
    /* non-JSON body */
  }
  const detail = problem.detail ?? problem.title ?? defaultMessage(res.status);

  const isAuthRoute = path.startsWith("/auth/");
  if (res.status === 401 && !isAuthRoute) {
    handleSessionEnded();
  }
  throw new ApiError(res.status, detail, problem.errors);
}

function defaultMessage(status: number) {
  switch (status) {
    case 400: return "The request was invalid.";
    case 401: return "You are not signed in.";
    case 403: return "You do not have permission to do that.";
    case 409: return "This conflicts with existing data.";
    case 500: return "Something went wrong on the server. Please try again.";
    default: return `Request failed (${status}).`;
  }
}

export const post = <T,>(path: string, body?: unknown) =>
  api<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
export const get = <T,>(path: string) => api<T>(path);
