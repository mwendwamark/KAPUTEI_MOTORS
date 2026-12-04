const DEFAULT_ADMIN_PATH = "/admin";
const INTERNAL_ORIGIN = "http://internal.invalid";

const POST_LOGIN_BLOCKED_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

const CALLBACK_BLOCKED_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
]);

type SafeAdminPath = {
  pathname: string;
  decodedPathname: string;
  search: string;
  href: string;
};

function normalisePathname(pathname: string): string {
  if (pathname.length > 1) {
    return pathname.replace(/\/+$/, "");
  }

  return pathname;
}

function hasParentSegment(pathname: string): boolean {
  return pathname.split("/").some((segment) => segment === "..");
}

function parseSafeAdminPath(value: unknown): SafeAdminPath | null {
  if (typeof value !== "string") {
    return null;
  }

  const candidate = value.trim();

  if (
    candidate.length === 0 ||
    candidate.length > 2048 ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(candidate)
  ) {
    return null;
  }

  const pathPart = candidate.split(/[?#]/, 1)[0] ?? "";

  let decodedPath: string;

  try {
    decodedPath = decodeURIComponent(pathPart);
  } catch {
    return null;
  }

  if (
    decodedPath.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(decodedPath) ||
    hasParentSegment(decodedPath)
  ) {
    return null;
  }

  let url: URL;

  try {
    url = new URL(candidate, INTERNAL_ORIGIN);
  } catch {
    return null;
  }

  if (
    url.origin !== INTERNAL_ORIGIN ||
    url.username !== "" ||
    url.password !== "" ||
    (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/")) ||
    hasParentSegment(url.pathname)
  ) {
    return null;
  }

  return {
    pathname: normalisePathname(url.pathname),
    decodedPathname: normalisePathname(decodedPath),
    search: url.search,
    href: `${url.pathname}${url.search}`,
  };
}

function isBlockedPath(parsed: SafeAdminPath, blocked: Set<string>): boolean {
  return blocked.has(parsed.pathname) || blocked.has(parsed.decodedPathname);
}

export function safePostLoginPath(value: unknown): string {
  const parsed = parseSafeAdminPath(value);

  if (!parsed || isBlockedPath(parsed, POST_LOGIN_BLOCKED_PATHS)) {
    return DEFAULT_ADMIN_PATH;
  }

  return parsed.href;
}

export function safeCallbackPath(value: unknown): string {
  const parsed = parseSafeAdminPath(value);

  if (!parsed || isBlockedPath(parsed, CALLBACK_BLOCKED_PATHS)) {
    return DEFAULT_ADMIN_PATH;
  }

  return parsed.href;
}
