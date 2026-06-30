/**
 * Frontend Logger
 * Wraps the shared logging middleware, pre-configured for "frontend" stack.
 * Auto-refreshes token before expiry using stored credentials.
 */
import { Log as _Log, configure } from "../../logging-middleware/index.js";

configure(
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJ2aXNoYWxjaG91ZGhhcnkyMTA1MjAwNUBnbWFpbC5jb20iLCJleHAiOjE3ODI4MTI0NTcsImlhdCI6MTc4MjgxMTU1NywiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6Ijk1ODNiZDI5LTNiMjItNDMyMS1hZWY3LTNjMDI2NGFlMGU2YiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InZpc2hhbCBjaG91ZGhhcnkiLCJzdWIiOiJkNzVlZWIwMy0yMTFkLTRhNGQtYjBiOS03ZTgzYWVlYjE1NmYifSwiZW1haWwiOiJ2aXNoYWxjaG91ZGhhcnkyMTA1MjAwNUBnbWFpbC5jb20iLCJuYW1lIjoidmlzaGFsIGNob3VkaGFyeSIsInJvbGxObyI6IjIzMDMwNTEwNTEwMTMiLCJhY2Nlc3NDb2RlIjoiY0pxYUVCIiwiY2xpZW50SUQiOiJkNzVlZWIwMy0yMTFkLTRhNGQtYjBiOS03ZTgzYWVlYjE1NmYiLCJjbGllbnRTZWNyZXQiOiJnU0J5ZXBTUXh1eE1yZ2R1In0.m-O3RQOwR-wm42kvIQS8S-r5PI5BiBh0otXUgM1zLHQ",
  {
    email: "vishalchoudhary21052005@gmail.com",
    name: "Vishal choudhary",
    mobileNo: "9142359287",
    githubUsername: "NULLPOINTERCODER",
    rollNo: "2303051051013",
    accessCode: "cJqaEB",
    clientID: "d75eeb03-211d-4a4d-b0b9-7e83aeeb156f",
    clientSecret: "gSByepSQxuxMrgdu",
  }
);

/**
 * Frontend-specific logger. Automatically sets stack to "frontend".
 * @param {"debug"|"info"|"warn"|"error"|"fatal"} level
 * @param {string} pkg - Component name (mapped to valid API package)
 * @param {string} message
 */
export async function Log(level, pkg, message) {
  return _Log("frontend", level, pkg, message);
}

export default { Log };
