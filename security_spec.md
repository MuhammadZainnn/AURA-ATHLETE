# Security Specification: AURA Premium Fitness Platform

This specification enforces security invariants and outlines 12 malicious payloads ("Dirty Dozen") designed to challenge and verify our secure ABAC (Attribute-Based Access Control) Firestore configuration.

## 1. Data Invariants
1. **User Ownership (Isolation)**: A user's profile and subcollection logs (workouts, heart rate, blood pressure, water, sleep, steps) MUST only be readable, writeable, or deletable by the owner authenticated with the matching `userId`.
2. **Registration Integrity**: A user profile document ID must match the `request.auth.uid`. No user can register a profile with a mismatching user ID.
3. **No Role Escalation**: There is no admin konsep in the app, but no client is permitted to bypass standard schema limits or inject malicious fields.
4. **Data Validation**: Fields must conform to designated types (e.g., `bpm` must be a number, `quality` must be an enum `['Good', 'Fair', 'Poor']`).
5. **No Negative Metrics**: Metrics like calories, steps count, heart rate BPM, water amount, and weight must be positive integers or floats.
6. **Immutable Creation Timestamps**: Fields like `createdAt` must match the server timestamp (`request.time`) at creation time and remain immutable thereafter.

## 2. The "Dirty Dozen" Malicious Payloads
The following payloads should be blocked by our Firestore Security Rules:

### PL-1: Identity Hijack (Create/Update another user's profile)
*   **Path**: `/users/attacker_uid` (Authenticated as `victim_uid`)
*   **Action**: `create` or `set`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-2: Profile Spoofing (Register with mismatched user ID field)
*   **Path**: `/users/victim_uid` (Authenticated as `victim_uid`)
*   **Payload**: `{ name: "Spoofed", xp: 1000, level: 100, badges: [] }` but trying to modify an external UID (not supported).
*   **Expected Result**: `PERMISSION_DENIED` (if keys size mismatch or ID poisoning).

### PL-3: Step Poisoning (Negative Steps Count)
*   **Path**: `/users/victim_uid/stepsLogs/log1` (Authenticated as `victim_uid`)
*   **Payload**: `{ count: -5000, date: "2026-06-30" }`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-4: Water Poisoning (Extreme Volume Exploit)
*   **Path**: `/users/victim_uid/waterLogs/log1` (Authenticated as `victim_uid`)
*   **Payload**: `{ amount: 9999999, timestamp: "2026-06-30T12:00:00.000Z" }`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-5: Sleep Quality Enum Poisoning
*   **Path**: `/users/victim_uid/sleepLogs/log1` (Authenticated as `victim_uid`)
*   **Payload**: `{ hours: 8, quality: "Insomniac", date: "2026-06-30" }`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-6: Path Variable Injection (ID Poisoning Attack)
*   **Path**: `/users/victim_uid/stepsLogs/MALICIOUS_LONG_JUNK_ID_SPAM_ATTACK_99999999`
*   **Payload**: `{ count: 100, date: "2026-06-30" }`
*   **Expected Result**: `PERMISSION_DENIED` (blocked by `isValidId()` limits)

### PL-7: Immutability Break (Tampering with profile creation timestamp)
*   **Path**: `/users/victim_uid` (Authenticated as `victim_uid`)
*   **Update Payload**: `{ name: "New Name", createdAt: "1970-01-01T00:00:00Z" }` (trying to alter `createdAt`)
*   **Expected Result**: `PERMISSION_DENIED`

### PL-8: Status Terminal Transition Bypass (Not applicable to direct simple models but schema check applies)
*   **Path**: `/users/victim_uid/sleepLogs/log1`
*   **Payload**: Missing required fields.
*   **Expected Result**: `PERMISSION_DENIED`

### PL-9: Ghost Field Injection (Shadow Update)
*   **Path**: `/users/victim_uid` (Authenticated as `victim_uid`)
*   **Update Payload**: `{ name: "Zain", isElitePremiumMember: true }`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-10: Heart Rate Overflow Attack
*   **Path**: `/users/victim_uid/heartRateLogs/log1` (Authenticated as `victim_uid`)
*   **Payload**: `{ bpm: 1200, timestamp: "2026-06-30T12:00:00Z" }`
*   **Expected Result**: `PERMISSION_DENIED`

### PL-11: Public Read Scraping
*   **Path**: `/users/victim_uid` (Read by an unauthenticated user, or different authenticated user)
*   **Expected Result**: `PERMISSION_DENIED`

### PL-12: Client Timestamp Hijack (Spoofed Workout Time)
*   **Path**: `/users/victim_uid/workoutLogs/log1` (Authenticated as `victim_uid`)
*   **Payload**: `{ exerciseId: "ex-1", exerciseName: "HIIT", date: "2026-06-30", duration: 30, calories: 300, createdAt: "2050-12-31T23:59:59Z" }`
*   **Expected Result**: `PERMISSION_DENIED` (must be `request.time`)

## 3. Core Assertion rules
These rules are formulated in `firestore.rules` to enforce the above invariants.
