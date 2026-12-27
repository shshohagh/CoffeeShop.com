# Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Ownership**: Every `users/{userId}`, `orders/{orderId}`, `bookings/{bookingId}`, and `contactMessages/{messageId}` record belongs strictly to an authenticated, email-verified user (`request.auth.uid`), and PII (`email`, `phone`, `deliveryAddress`) is readable only by the document owner or verified admin.
2. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps on Firestore writes MUST equal `request.time` (server timestamps).
3. **Immutability**: `userId`, `uid`, `orderNumber`, `createdAt`, `items`, `customer`, `subtotal`, `tax`, `deliveryFee`, `tip`, `total` cannot be altered after creation.
4. **Terminal State Locking**: Once an order reaches `'delivered'` or `'ready'`, non-admin updates are blocked; similarly, once a booking reaches `'cancelled'`, non-admin updates are blocked.
5. **Bounded Arrays & Strings**: Order `items` list is bounded (`1..25`), `statusHistory` is bounded (`1..10`), and every string field enforces explicit `.size()` bounds. Document IDs must match `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
6. **Zero Payment Secrets**: Payment card numbers, expiry, and CVV are never stored in Firestore (`customer` map strictly allows `fullName`, `phoneNumber`, `email`, `deliveryType`, `deliveryAddress`, `instructions`, `paymentMethod`).

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated order creation (`request.auth == null`) -> `PERMISSION_DENIED`.
2. Unverified email user creating a booking (`email_verified == false`) -> `PERMISSION_DENIED`.
3. Identity spoofing: User A writes `/orders/{id}` with `userId: "userB"` -> `PERMISSION_DENIED`.
4. Shadow/ghost field injection: Adding `isAdmin: true` or `role: "admin"` on `/users/{uid}` -> `PERMISSION_DENIED`.
5. Client-forged timestamp: Sending `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
6. ID poisoning: Writing `/orders/` with a 1500-char or invalid-char document ID -> `PERMISSION_DENIED`.
7. Order price tampering on update: Owner attempts to alter `total: 0.01` on `/orders/{id}` -> `PERMISSION_DENIED`.
8. Terminal state bypass: Non-admin attempts to revert `status: 'delivered'` back to `'brewing'` -> `PERMISSION_DENIED`.
9. Unbounded array DOS: Sending 100 `items` in `/orders/{id}` -> `PERMISSION_DENIED`.
10. PII leak via `list`: User A queries `/orders` or `/bookings` without filtering by `userId == request.auth.uid` -> `PERMISSION_DENIED`.
11. Cross-user `get`: User A attempts `getDoc` on User B's `/bookings/{id}` or `/users/{userB}` -> `PERMISSION_DENIED`.
12. Spoofed admin email without verification (`email == "shshohagh4@gmail.com"`, `email_verified == false`) -> `PERMISSION_DENIED`.
