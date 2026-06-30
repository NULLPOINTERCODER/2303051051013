/**
 * Logger configuration for the backend.
 * Wraps the shared logging middleware, pre-configured for the "backend" stack.
 * Passes auth credentials so the token auto-refreshes before expiry.
 */
import "dotenv/config";
import { Log as _Log, configure } from "../../logging-middleware/index.js";

configure(process.env.ACCESS_TOKEN || "", {
  email: "vishalchoudhary21052005@gmail.com",
  name: "Vishal choudhary",
  mobileNo: "9142359287",
  githubUsername: "NULLPOINTERCODER",
  rollNo: "2303051051013",
  accessCode: "cJqaEB",
  clientID: "d75eeb03-211d-4a4d-b0b9-7e83aeeb156f",
  clientSecret: "gSByepSQxuxMrgdu",
});

/**
 * Backend-specific logger. Automatically sets stack to "backend".
 * @param {"debug"|"info"|"warn"|"error"|"fatal"} level
 * @param {string} pkg - Component name (will be mapped to valid API package name)
 * @param {string} message
 */
export async function Log(level, pkg, message) {
  return _Log("backend", level, pkg, message);
}

export default { Log };
