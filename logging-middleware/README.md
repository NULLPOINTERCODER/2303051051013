## Logging Middleware

A reusable logging package for the campus notification platform. Sends structured log entries to the evaluation logging service.

### Usage

```js
import { Log, configure } from '../logging-middleware/index.js';

// Configure once with your Bearer token
configure('your-access-token-here');

// Log anywhere in your app
await Log('backend', 'info', 'controller', 'Fetched notifications for student 42');
await Log('backend', 'error', 'db', 'Failed to connect to database');
await Log('frontend', 'debug', 'hook', 'useNotifications called with filter: Placement');
```

### API

#### `configure(token: string)`
Sets the Bearer token used for authenticating log requests. Call once at app startup.

#### `Log(stack, level, package, message)`
Sends a log entry to the evaluation service.

| Param | Type | Allowed Values |
|---|---|---|
| `stack` | string | `"backend"`, `"frontend"` |
| `level` | string | `"debug"`, `"info"`, `"warn"`, `"error"`, `"fatal"` |
| `package` | string | Any lowercase string (e.g. `"controller"`, `"db"`, `"cache"`) |
| `message` | string | Any non-empty string |

All values are normalized to **lowercase** automatically.

### Endpoint
`POST http://4.224.186.213/evaluation-service/logs`
