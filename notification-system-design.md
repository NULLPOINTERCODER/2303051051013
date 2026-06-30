# Notification System Design

---

## Stage 1 — REST API Design

### Overview

The campus notification platform supports real-time delivery of Placement, Event, and Result notifications to students. The API follows REST conventions with predictable resource naming, consistent JSON schemas, and real-time capability via Server-Sent Events (SSE).

---

### Base URL
```
http://localhost:3000/api
```

---

### Authentication

> For this evaluation, users are assumed pre-authorised. No login is required.

All requests use the header:
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

### Data Models

#### Notification Object
```json
{
  "id": "uuid-v4",
  "studentId": "42",
  "title": "Placement Drive — TCS",
  "message": "TCS is conducting a campus placement drive on July 5th...",
  "type": "Placement",
  "isRead": false,
  "createdAt": "2025-06-30T09:00:00.000Z"
}
```

**`type` Enum Values:** `"Placement"` | `"Event"` | `"Result"`

---

### Endpoints

#### 1. Get All Notifications (Paginated)

```
GET /api/notifications
```

**Query Parameters:**

| Param | Type | Description |
|---|---|---|
| `studentId` | string | Filter by student ID |
| `type` | string | Filter by type: `Placement`, `Event`, `Result` |
| `isRead` | boolean | Filter by read status: `true` or `false` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

**Request Headers:**
```
Content-Type: application/json
```

**Response: 200 OK**
```json
{
  "success": true,
  "notifications": [
    {
      "id": "a1b2c3d4-...",
      "studentId": "42",
      "title": "Placement Drive — TCS",
      "message": "TCS is conducting a campus placement drive on July 5th.",
      "type": "Placement",
      "isRead": false,
      "createdAt": "2025-06-30T09:00:00.000Z"
    }
  ],
  "total": 10,
  "page": 1,
  "totalPages": 2,
  "limit": 5
}
```

---

#### 2. Get Single Notification

```
GET /api/notifications/:id
```

**Response: 200 OK**
```json
{
  "success": true,
  "notification": {
    "id": "a1b2c3d4-...",
    "studentId": "42",
    "title": "Placement Drive — TCS",
    "message": "TCS is conducting a campus placement drive on July 5th.",
    "type": "Placement",
    "isRead": false,
    "createdAt": "2025-06-30T09:00:00.000Z"
  }
}
```

**Response: 404 Not Found**
```json
{
  "success": false,
  "error": "Notification not found"
}
```

---

#### 3. Create Notification

```
POST /api/notifications
```

**Request Body:**
```json
{
  "studentId": "42",
  "title": "Placement Drive — Infosys",
  "message": "Infosys Power Programmer drive scheduled for July 10th.",
  "type": "Placement"
}
```

**Response: 201 Created**
```json
{
  "success": true,
  "notification": {
    "id": "new-uuid-...",
    "studentId": "42",
    "title": "Placement Drive — Infosys",
    "message": "Infosys Power Programmer drive scheduled for July 10th.",
    "type": "Placement",
    "isRead": false,
    "createdAt": "2025-06-30T10:00:00.000Z"
  }
}
```

**Response: 400 Bad Request**
```json
{
  "success": false,
  "error": "Missing required fields: studentId, title, message, type"
}
```

---

#### 4. Mark Single Notification as Read

```
PATCH /api/notifications/:id/read
```

**Request Body:** *(empty)*

**Response: 200 OK**
```json
{
  "success": true,
  "notification": {
    "id": "a1b2c3d4-...",
    "isRead": true,
    "...": "other fields"
  }
}
```

---

#### 5. Mark All Notifications as Read

```
PATCH /api/notifications/read-all?studentId=42
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "10 notifications marked as read"
}
```

---

#### 6. Delete Notification

```
DELETE /api/notifications/:id
```

**Response: 200 OK**
```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

#### 7. Get Unread Count

```
GET /api/notifications/unread-count?studentId=42
```

**Response: 200 OK**
```json
{
  "success": true,
  "unreadCount": 5
}
```

---

#### 8. Real-Time Stream (SSE)

```
GET /api/notifications/stream?studentId=42
```

**Headers:**
```
Accept: text/event-stream
Cache-Control: no-cache
```

**Response (stream):**
```
data: {"event":"connected","clientId":"42-1719734400000"}

data: {"event":"new_notification","data":{"id":"...","title":"New Placement Drive",...}}

: heartbeat
```

The client opens this long-lived connection. When a new notification is POSTed for that `studentId`, the server pushes it immediately without polling.

---

### Error Response Format

All errors follow this structure:
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

| HTTP Status | Meaning |
|---|---|
| 400 | Bad Request — missing/invalid fields |
| 404 | Not Found — resource doesn't exist |
| 500 | Internal Server Error |

---

## Stage 2 — Database Design

### Recommended Database: PostgreSQL

**Rationale:**
- **ACID Compliance** — Guarantees that notification delivery and read-status updates are atomic. If a bulk-notify transaction fails, no partial state is written.
- **Relational Model** — Notifications naturally reference Students (foreign key). JOINs let us query "all unread notifications for a student" efficiently.
- **Mature Ecosystem** — Excellent Node.js drivers (`pg`, `prisma`), robust indexing, partitioning, and connection pooling support.
- **JSON Support** — `JSONB` columns let us attach arbitrary metadata (e.g., deep link URLs) without schema migrations.

---

### Schema

```sql
-- Students table
CREATE TABLE students (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255)        NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  roll_no     VARCHAR(50) UNIQUE  NOT NULL,
  created_at  TIMESTAMPTZ         DEFAULT NOW()
);

-- Notification type enum
CREATE TYPE notification_type AS ENUM ('Placement', 'Event', 'Result');

-- Notifications table
CREATE TABLE notifications (
  id          UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  INTEGER             NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title       VARCHAR(500)        NOT NULL,
  message     TEXT                NOT NULL,
  type        notification_type   NOT NULL,
  is_read     BOOLEAN             NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_notifications_student    ON notifications (student_id);
CREATE INDEX idx_notifications_student_unread
  ON notifications (student_id, is_read)
  WHERE is_read = FALSE;
CREATE INDEX idx_notifications_student_type_created
  ON notifications (student_id, type, created_at DESC);
```

---

### Scalability Problems at High Volume

| Problem | Description | Solution |
|---|---|---|
| **Table bloat** | Millions of rows slow full-table scans | Table partitioning by `created_at` (monthly) |
| **Read bottleneck** | Every page load hits DB | Redis cache for notification lists (TTL 60s) |
| **Write spike** | 50k inserts during "Notify All" | Message queue (Bull + Redis) — batch inserts |
| **Index overhead** | Too many indexes slow INSERTs | Keep only selective indexes; drop unused ones |
| **Connection pool** | High concurrency exhausts DB connections | PgBouncer connection pooler |

---

### SQL Queries

#### Fetch paginated notifications for a student (with filters):
```sql
SELECT id, title, message, type, is_read, created_at
FROM notifications
WHERE student_id = $1
  AND ($2::notification_type IS NULL OR type = $2)
  AND ($3::boolean IS NULL OR is_read = $3)
ORDER BY created_at DESC
LIMIT $4 OFFSET $5;
```

#### Count unread notifications:
```sql
SELECT COUNT(*) AS unread_count
FROM notifications
WHERE student_id = $1
  AND is_read = FALSE;
```

#### Mark all as read:
```sql
UPDATE notifications
SET is_read = TRUE
WHERE student_id = $1
  AND is_read = FALSE;
```

---

## Stage 3 — Query Analysis & Optimization

### Original Query

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

### Is the Query Accurate?

**Partially.** The logic is correct — it returns unread notifications for a student. However:
- `SELECT *` fetches all columns including potentially large `message` TEXT fields — wasteful if the UI only needs `title`, `type`, `createdAt`.
- `ORDER BY createdAt ASC` returns oldest first. For a notification inbox, **descending** (newest first) is usually expected.

---

### Why Is This Slow?

With 50,000 students and 5,000,000 notifications, this query will perform a **full table scan** if there are no indexes on `(studentID, isRead)`. PostgreSQL must examine all 5M rows to find matches.

**Root cause:** Missing composite index.

---

### Fix: Composite Index

```sql
-- Partial index (only on unread rows — much smaller, faster)
CREATE INDEX idx_notifications_unread_by_student
  ON notifications (student_id, created_at DESC)
  WHERE is_read = FALSE;
```

This index is **tiny** (only unread rows) and allows the query to skip directly to the target student's unread notifications in O(log n) time.

**Estimated cost reduction:** From sequential scan (O(n)) to index scan (O(log n + k)) where k = matching rows.

---

### "Index Every Column" Advice — Is It Effective?

**No. This advice is harmful.** Here's why:

| Concern | Explanation |
|---|---|
| **Slower writes** | Every INSERT/UPDATE/DELETE must update ALL indexes. With 50k students getting notifications simultaneously, this adds massive write overhead. |
| **Wasted storage** | Indexes consume disk space. Unused indexes bloat the database. |
| **Planner confusion** | PostgreSQL's query planner may choose a suboptimal index if too many exist. |
| **Index maintenance cost** | VACUUM and ANALYZE must process all indexes — more indexes = slower maintenance. |

**Better strategy:** Index only columns that appear in `WHERE`, `ORDER BY`, or `JOIN` clauses with high selectivity.

---

### Query: Placement Notifications in Last 7 Days

```sql
SELECT id, student_id, title, message, created_at
FROM notifications
WHERE type = 'Placement'
  AND created_at >= NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;
```

**Supporting index:**
```sql
CREATE INDEX idx_notifications_type_created
  ON notifications (type, created_at DESC);
```

---

## Stage 4 — Caching Strategy

### Problem

Notifications are fetched on **every page load** for every student. With 50,000 students and frequent page refreshes, the DB is getting overwhelmed.

---

### Solutions & Tradeoffs

#### Strategy 1: Redis Cache (Recommended)

**How:** Cache `GET /api/notifications?studentId=X` results in Redis with a TTL of 60 seconds.

```
Request → Check Redis → HIT: return cached data
                      → MISS: query DB → store in Redis → return data
```

**Invalidation:** When a new notification is created or `isRead` changes for a student, delete their cache key.

| Tradeoff | Detail |
|---|---|
| ✅ Massive read reduction | 95%+ cache hit ratio for active students |
| ✅ Sub-millisecond response | Redis in-memory reads are ~0.1ms |
| ⚠️ Stale data risk | Up to 60s delay in seeing new notifications (mitigated by SSE push) |
| ⚠️ Cache invalidation complexity | Must invalidate on every write operation |
| ❌ Infrastructure cost | Requires Redis server |

---

#### Strategy 2: Server-Sent Events (SSE) — Push Instead of Poll

**How:** Frontend maintains a persistent SSE connection. When a new notification arrives, server pushes it immediately — no polling needed.

| Tradeoff | Detail |
|---|---|
| ✅ Eliminates polling | DB is only hit when data actually changes |
| ✅ Real-time | Instant delivery |
| ⚠️ Connection overhead | 50k open SSE connections = significant server memory |
| ⚠️ Requires load balancer config | Sticky sessions or shared pub/sub (Redis Pub/Sub) |

---

#### Strategy 3: Pagination + Lazy Loading

**How:** Never load all notifications at once. Load 10 at a time; fetch more only when user scrolls.

| Tradeoff | Detail |
|---|---|
| ✅ Reduces data transfer | Only fetch what's visible |
| ✅ Simple to implement | No extra infrastructure |
| ⚠️ Still hits DB on scroll | Doesn't reduce DB load if users scroll frequently |

---

#### Strategy 4: Read-Through Cache + Write-Through Cache

**How:** Cache is always updated on writes (write-through), so reads always get fresh data.

| Tradeoff | Detail |
|---|---|
| ✅ Always consistent | No stale data risk |
| ⚠️ Write latency | Every write hits both DB and cache |

---

### Recommended Combined Strategy

```
SSE (real-time push) + Redis cache (read) + Pagination (transfer efficiency)
```

This eliminates polling, serves reads from memory, and keeps payloads small.

---

## Stage 5 — Bulk Notification Architecture

### Problem

When HR clicks "Notify All", 50,000 students must receive an email AND an in-app notification simultaneously.

### Issues with Naive Pseudocode

A typical naive implementation loops through all 50,000 students synchronously — this will:
- Block the request thread for minutes
- Cause DB connection exhaustion
- Fail silently if email provider rate-limits
- Have no retry mechanism for failures

---

### Better Solution: Message Queue Architecture

```
HR clicks "Notify All"
        ↓
POST /api/notifications/broadcast (returns 202 Accepted immediately)
        ↓
Enqueue 1 "broadcast" job to Bull Queue (Redis-backed)
        ↓
Worker picks up job → fetches all studentIds in batches of 100
        ↓
For each batch:
  ├─ Bulk INSERT notifications into DB
  ├─ Push SSE event to connected clients
  └─ Enqueue email jobs (separate email queue)
        ↓
Email Worker → sends emails via SendGrid/SES with retry logic
```

**Key Benefits:**
- HR sees immediate `202 Accepted` — no timeout
- Workers process in parallel with rate limiting
- Failed jobs auto-retry (3 attempts with exponential backoff)
- Email and in-app are decoupled — email failure doesn't block in-app
- Scales horizontally — add more workers as load increases
