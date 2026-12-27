/**
 * Security Rules Specification & Red-Team Attack Matrix for CoffeeShop.com.
 * Maps the 12 adversarial "Dirty Dozen" test payloads against /firestore.rules.
 * Run against Firebase Rules Emulator (`@firebase/rules-unit-testing`) when an emulator is available.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED' | 'ALLOW';
  payload: Record<string, unknown>;
  enforcedByRule: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated order creation',
    collectionPath: 'orders/ord_1001',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { auth: null, id: 'ord_1001', userId: 'anon', status: 'confirmed' },
    enforcedByRule: 'isVerified() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Unverified email user creating booking',
    collectionPath: 'bookings/tbl_1001',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { auth: { uid: 'userA', email_verified: false }, id: 'tbl_1001', userId: 'userA' },
    enforcedByRule: 'isVerified() requires request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Identity spoofing on order creation',
    collectionPath: 'orders/ord_1002',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { auth: { uid: 'userA', email_verified: true }, id: 'ord_1002', userId: 'userB' },
    enforcedByRule: 'incoming().userId == request.auth.uid',
  },
  {
    id: 4,
    name: 'Shadow/ghost privilege field injection on user profile',
    collectionPath: 'users/userA',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { uid: 'userA', displayName: 'Alice', email: 'alice@example.com', isAdmin: true, role: 'admin' },
    enforcedByRule: "isValidUserProfile enforces keys().hasOnly(['uid','displayName','email','photoURL','createdAt','updatedAt'])",
  },
  {
    id: 5,
    name: 'Client-forged createdAt timestamp',
    collectionPath: 'orders/ord_1003',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 6,
    name: 'Document ID poisoning (invalid chars or >128 chars)',
    collectionPath: `orders/${'x'.repeat(200)}`,
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { id: 'x'.repeat(200), userId: 'userA' },
    enforcedByRule: "isValidDocId enforces id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$')",
  },
  {
    id: 7,
    name: 'Order price tampering on update',
    collectionPath: 'orders/ord_1004',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { total: 0.01, status: 'brewing' },
    enforcedByRule: "affectedKeys().hasOnly(['status','statusHistory','courier','estimatedArrivalAt','updatedAt']) && incoming().total == existing().total",
  },
  {
    id: 8,
    name: 'Terminal state bypass / backwards state shortcutting',
    collectionPath: 'orders/ord_1005',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { existingStatus: 'delivered', nextStatus: 'brewing' },
    enforcedByRule: "!(existing().status in ['delivered', 'ready']) && isValidOrderTransition(...)",
  },
  {
    id: 9,
    name: 'Unbounded items array DoS (> 25 items)',
    collectionPath: 'orders/ord_1006',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { itemsCount: 100 },
    enforcedByRule: 'data.items is list && data.items.size() >= 1 && data.items.size() <= 25',
  },
  {
    id: 10,
    name: 'Unscoped collection list PII leak',
    collectionPath: 'orders',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    payload: { query: 'collection(db, "orders") without where("userId", "==", uid)' },
    enforcedByRule: 'allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin())',
  },
  {
    id: 11,
    name: 'Cross-user single-document get on private booking',
    collectionPath: 'bookings/tbl_userB',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    payload: { requesterUid: 'userA', existingUserId: 'userB' },
    enforcedByRule: 'allow get restricts to isOwner(existing().userId) || isAdmin()',
  },
  {
    id: 12,
    name: 'Spoofed admin email without email verification',
    collectionPath: 'orders/ord_userB',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    payload: { auth: { uid: 'attacker', email: 'shshohagh4@gmail.com', email_verified: false } },
    enforcedByRule: 'isAdmin() enforces isVerified() (email_verified == true)',
  },
];
