export interface ProblemDetail {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  code?: string;
  fieldErrors?: Record<string, string>;
  timestamp?: string;
  traceId?: string;
  [key: string]: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: string;
  readonly fieldErrors: Record<string, string>;
  readonly traceId?: string;
  readonly problem?: ProblemDetail;

  constructor(problem: ProblemDetail) {
    const code = problem.code ?? `HTTP_${problem.status}`;
    const detail =
      problem.detail ??
      problem.title ??
      (problem.status >= 500
        ? "Service is temporarily unavailable. Please try again shortly."
        : "The request could not be completed.");

    super(detail);
    this.name = "ApiError";
    this.status = problem.status;
    this.code = code;
    this.detail = detail;
    this.fieldErrors = problem.fieldErrors ?? {};
    this.traceId = problem.traceId;
    this.problem = problem;
  }
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError;
}

export async function parseProblemResponse(res: Response): Promise<ApiError> {
  const contentType = res.headers.get("content-type") ?? "";

  if (contentType.includes("json")) {
    try {
      const data = (await res.json()) as Partial<ProblemDetail>;
      return new ApiError({
        type: data.type ?? "about:blank",
        title: data.title ?? res.statusText,
        status: typeof data.status === "number" ? data.status : res.status,
        detail: data.detail,
        code: data.code,
        fieldErrors: data.fieldErrors,
        timestamp: data.timestamp,
        traceId: data.traceId,
      });
    } catch {
      // Fall through to status-based fallback below.
    }
  }

  if ([502, 503, 504].includes(res.status)) {
    return new ApiError({
      status: 503,
      code: "BACKEND_WAKEUP",
      title: "Service Unavailable",
      detail: "PaySplit backend is waking up or temporarily unreachable. Please retry in a few seconds.",
    });
  }

  return new ApiError({
    status: res.status,
    title: res.statusText,
    code: `HTTP_${res.status}`,
    detail: res.statusText || "Request failed.",
  });
}
