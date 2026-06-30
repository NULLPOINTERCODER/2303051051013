/**
 * Logging Middleware
 * Reusable logging function for campus notification platform.
 * Sends structured log entries to the evaluation logging service.
 */

const LOG_ENDPOINT = "http://4.224.186.213/evaluation-service/logs";
const AUTH_ENDPOINT = "http://4.224.186.213/evaluation-service/auth";

const VALID_STACKS = ["backend", "frontend"];
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];

// Valid package names accepted by the evaluation API
const VALID_PACKAGES = ["cache", "controller", "db", "middleware", "handler", "service", "auth"];

// Auth credentials for auto token refresh
let _authCredentials = null;
let _accessToken = "";
let _tokenExpiry = 0;

/**
 * Configure the logger with a Bearer token and optionally auto-refresh credentials.
 * @param {string} token - Bearer token from auth endpoint
 * @param {object} [credentials] - Auth credentials for auto token refresh
 * @param {string} credentials.email
 * @param {string} credentials.name
 * @param {string} credentials.mobileNo
 * @param {string} credentials.githubUsername
 * @param {string} credentials.rollNo
 * @param {string} credentials.accessCode
 * @param {string} credentials.clientID
 * @param {string} credentials.clientSecret
 */
export function configure(token, credentials = null) {
  _accessToken = token;
  _authCredentials = credentials;
  // Parse expiry from JWT payload
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    _tokenExpiry = payload.MapClaims?.exp || payload.exp || 0;
  } catch {
    _tokenExpiry = 0;
  }
}

/**
 * Auto-refresh token if expired and credentials are available
 */
async function ensureValidToken() {
  const nowSec = Math.floor(Date.now() / 1000);
  if (_tokenExpiry > 0 && nowSec >= _tokenExpiry - 30 && _authCredentials) {
    try {
      const res = await fetch(AUTH_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(_authCredentials),
      });
      if (res.ok) {
        const data = await res.json();
        _accessToken = data.access_token;
        try {
          const payload = JSON.parse(atob(_accessToken.split(".")[1]));
          _tokenExpiry = payload.MapClaims?.exp || payload.exp || 0;
        } catch { /* ignore */ }
      }
    } catch { /* ignore network errors */ }
  }
}

/**
 * Map a component name to the nearest valid API package name
 * @param {string} pkg
 * @returns {string}
 */
function resolvePackage(pkg) {
  const lower = pkg.toLowerCase().replace(/[^a-z]/g, "");
  // Direct match
  if (VALID_PACKAGES.includes(lower)) return lower;
  // Fuzzy mapping
  if (lower.includes("cache")) return "cache";
  if (lower.includes("control")) return "controller";
  if (lower.includes("db") || lower.includes("data") || lower.includes("store")) return "db";
  if (lower.includes("middle")) return "middleware";
  if (lower.includes("handle") || lower.includes("route") || lower.includes("server")) return "handler";
  if (lower.includes("serv")) return "service";
  if (lower.includes("auth")) return "auth";
  if (lower.includes("hook") || lower.includes("page") || lower.includes("component") ||
      lower.includes("api") || lower.includes("log") || lower.includes("seed")) return "handler";
  return "service"; // fallback
}

/**
 * Send a structured log entry to the evaluation logging service.
 * @param {"backend"|"frontend"} stack - The stack where the log originates
 * @param {"debug"|"info"|"warn"|"error"|"fatal"} level - Log severity level
 * @param {string} pkg - The package/component being logged (e.g. "cache", "controller", "db")
 * @param {string} message - The log message (min 5, max 48 chars)
 * @returns {Promise<void>}
 */
export async function Log(stack, level, pkg, message) {
  const stackLower = String(stack).toLowerCase();
  const levelLower = String(level).toLowerCase();

  if (!VALID_STACKS.includes(stackLower)) {
    throw new Error(`Invalid stack "${stack}". Must be: ${VALID_STACKS.join(", ")}`);
  }
  if (!VALID_LEVELS.includes(levelLower)) {
    throw new Error(`Invalid level "${level}". Must be: ${VALID_LEVELS.join(", ")}`);
  }

  const pkgResolved = resolvePackage(pkg);

  // Enforce message constraints: 5–48 chars
  let msgFinal = String(message).trim().slice(0, 48);
  if (msgFinal.length < 5) {
    msgFinal = msgFinal.padEnd(5, ".");
  }

  // Ensure token is valid before sending
  await ensureValidToken();

  const payload = {
    stack: stackLower,
    level: levelLower,
    package: pkgResolved,
    message: msgFinal,
  };

  try {
    const response = await fetch(LOG_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${_accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      // Silently fail — logging should never crash the application
      console.error(`[logging-middleware] Log failed: ${response.status} ${text}`);
    }
  } catch (err) {
    // Network errors — silently fail so app doesn't crash
    console.error(`[logging-middleware] Network error:`, err.message);
  }
}

export default { Log, configure };
