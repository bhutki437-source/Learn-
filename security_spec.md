# SciLearn AI Security Specification

## 1. Data Invariants
1. Every user profile (`/users/{userId}`) belongs strictly to the authenticated user whose `request.auth.uid == userId` and `incoming().uid == request.auth.uid`.
2. Every saved lesson (`/users/{userId}/lessons/{lessonId}`) and quiz attempt (`/users/{userId}/quizAttempts/{attemptId}`) must have `ownerId == request.auth.uid` and `userId == request.auth.uid`.
3. No PII (email, phone, physical address) is stored in Firestore documents.
4. `uid`, `ownerId`, and `createdAt` are immutable after document creation.
5. `createdAt` and `updatedAt` must equal `request.time`.
6. Write operations require `request.auth.token.email_verified == true`.
7. All strings, arrays, and document IDs are strictly bounded to prevent resource exhaustion attacks.
8. Unknown/shadow fields are rejected on creation (`keys().hasOnly(...)`) and on update (`affectedKeys().hasOnly(...)`).
9. List queries explicitly enforce `resource.data.ownerId == request.auth.uid` in addition to path ownership.
10. Quiz attempts are append-only (or deletable by owner) and cannot be altered to spoof scores after recording.

## 2. Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user profile read**: User B runs `get(/users/userA)`.
2. **Cross-user lesson list**: User B runs `list(/users/userA/lessons)`.
3. **Owner spoofing on create**: User A creates `/users/userA/lessons/l1` with `ownerId: "userB"`.
4. **Shadow field on profile create**: User A creates `/users/userA` with extra field `isAdmin: true`.
5. **Shadow field on lesson update**: User A updates `/users/userA/lessons/l1` adding `verified: true`.
6. **Immutable owner mutation**: User A updates `/users/userA/lessons/l1` changing `ownerId: "other"`.
7. **Client timestamp forgery**: User A creates `/users/userA/quizAttempts/a1` with `createdAt: Timestamp(2020-01-01)`.
8. **ID poisoning**: User A writes `/users/userA/lessons/invalid$id!with*badchars`.
9. **Oversized string injection**: User A creates a lesson with `topic` length 500 chars (> 200).
10. **Invalid enum injection**: User A sets `preferredSubject: "Astrology"`.
11. **Unverified email write**: User with `email_verified: false` attempts to save a lesson.
12. **Quiz attempt tampering**: User A attempts to update `/users/userA/quizAttempts/a1` to change `percentage: 100`.
