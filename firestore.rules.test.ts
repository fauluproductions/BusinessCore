/**
 * BusinessCore Firestore Security Rules Verification Matrix
 * Documents the expected outcomes for the 12 adversarial payloads in security_spec.md.
 * Run against the Firebase Local Emulator Suite when testing locally with @firebase/rules-unit-testing.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  rationale: string;
}

export const SECURITY_TEST_CASES: SecurityTestCase[] = [
  { id: 1, name: 'Unauthenticated lead list', operation: 'list', path: '/leads', expected: 'PERMISSION_DENIED', rationale: 'Private PII restricted to staff roles.' },
  { id: 2, name: 'Unauthenticated job application get', operation: 'get', path: '/job_applications/app_1', expected: 'PERMISSION_DENIED', rationale: 'Private candidate records restricted to staff.' },
  { id: 3, name: 'Lead state shortcutting on create', operation: 'create', path: '/leads/lead_1', expected: 'PERMISSION_DENIED', rationale: 'Public create forces stage == New Lead.' },
  { id: 4, name: 'Lead shadow field injection', operation: 'create', path: '/leads/lead_2', expected: 'PERMISSION_DENIED', rationale: 'hasOnly() blocks extra unknown fields.' },
  { id: 5, name: 'Lead spoofed timestamp', operation: 'create', path: '/leads/lead_3', expected: 'PERMISSION_DENIED', rationale: 'createdAt and updatedAt must equal request.time.' },
  { id: 6, name: 'Viewer modifying lead stage', operation: 'update', path: '/leads/lead_1', expected: 'PERMISSION_DENIED', rationale: 'Only editors and admins may update leads.' },
  { id: 7, name: 'Unverified admin email spoof', operation: 'update', path: '/settings/site', expected: 'PERMISSION_DENIED', rationale: 'isBootstrapAdmin requires email_verified == true.' },
  { id: 8, name: 'Self-assigned admin role', operation: 'create', path: '/users/user_self', expected: 'PERMISSION_DENIED', rationale: 'Only verified admins can create user role records.' },
  { id: 9, name: 'Mutating audit log entry', operation: 'update', path: '/audit_logs/log_1', expected: 'PERMISSION_DENIED', rationale: 'Audit logs are strictly append-only.' },
  { id: 10, name: 'Oversized document ID poisoning', operation: 'create', path: '/services/' + 'x'.repeat(200), expected: 'PERMISSION_DENIED', rationale: 'isValidId enforces <= 128 chars.' },
  { id: 11, name: 'Unfiltered service list read', operation: 'list', path: '/services', expected: 'PERMISSION_DENIED', rationale: 'Public list requires published == true.' },
  { id: 12, name: 'Service type/size poisoning', operation: 'update', path: '/services/svc_1', expected: 'PERMISSION_DENIED', rationale: 'isValidService validates all field types and sizes.' },
];
