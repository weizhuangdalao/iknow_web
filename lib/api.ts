/**
 * 后端访问层（仅在服务端运行）。
 *
 * 约定：
 * - 所有接口都在 /api/v1 下，成功返回 { code, message, data }
 * - 失败返回 RFC 9457 problem+json（见后端 app/core/errors.py）
 * - 读接口全部公开，不需要任何令牌；写接口不在此文件里使用
 */

import type { Envelope, Problem } from "./types";

export const API_BASE = (
  process.env.API_BASE_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const API_PREFIX = "/api/v1";

/** 后端列表接口是 POST（带查询体），fetch 不会缓存 POST，因此统一按实时读取处理 */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON 请求体 */
  body?: unknown;
  timeoutMs?: number;
};

function describeProblem(raw: string, status: number): string {
  try {
    const problem = JSON.parse(raw) as Problem;
    if (problem.errors?.length) {
      const first = problem.errors[0];
      const field = first.loc?.filter((p) => p !== "body").join(".");
      return `${field ? `${field}: ` : ""}${first.msg}`;
    }
    if (problem.detail) return problem.detail;
    if (problem.title) return problem.title;
  } catch {
    /* 非 JSON 响应，落到下面的兜底 */
  }
  return raw?.slice(0, 160) || `后端返回 ${status}`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, timeoutMs = 9000 } = options;
  const url = `${API_BASE}${API_PREFIX}${path}`;

  const headers: Record<string, string> = { Accept: "application/json" };
  let payload: string | undefined;

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: payload,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ApiError(0, "无法连接后端服务，请确认 FastAPI 是否已启动");
  }

  const text = await response.text();

  if (!response.ok) {
    throw new ApiError(response.status, describeProblem(text, response.status));
  }

  if (!text) return undefined as T;

  let envelope: Envelope<T>;
  try {
    envelope = JSON.parse(text) as Envelope<T>;
  } catch {
    throw new ApiError(response.status, "后端返回了无法解析的响应");
  }

  return envelope.data;
}

/** 把后端返回的相对静态资源地址补全成可访问的 origin。 */
export function resolveMediaUrl(url: string): string {
  const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.replace(/\/+$/, "");
  if (!url) return url;
  if (/^(data:|blob:)/.test(url)) return url;

  // 后端富文本里的图片常写成 127.0.0.1:8000/static/...，部署后需要换 origin
  if (mediaBase) {
    return url.replace(/^https?:\/\/[^/]+(?=\/static\/)/, mediaBase);
  }
  return url;
}
