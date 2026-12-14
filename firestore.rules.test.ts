import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  emailToDocId,
  USER_SCHEMA_LIMITS,
  validateCreateUserInput,
} from './src/utils/userValidation';

const rulesSource = fs.readFileSync('./firestore.rules', 'utf8');

test('Dirty Dozen & Eight Pillars: firestore.rules enforces default deny, verified email, PII isolation, and action-based updates', () => {
  assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /salem666@gmail\.com/);
  assert.match(rulesSource, /isValidAppUser\(incoming\(\)\)/);
  assert.match(rulesSource, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rulesSource, /incoming\(\)\.email == existing\(\)\.email/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesSource, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesSource, /existing\(\)\.status == 'active'/);
  assert.match(rulesSource, /allow update: if false;/);
});

test('Dirty Dozen: client validation rejects invalid emails, oversized names, and produces safe Firestore document IDs', () => {
  const valid = validateCreateUserInput({
    email: '  Carlos.Perez+sv@Gmail.com ',
    displayName: 'Carlos Pérez',
    role: 'user',
    planTier: 'hogar',
    status: 'active',
    notes: 'Familia San Salvador',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.email, 'carlos.perez+sv@gmail.com');
  assert.equal(
    USER_SCHEMA_LIMITS.idPattern.test(valid.sanitized?.docId ?? ''),
    true
  );

  // Oversized displayName (value poisoning)
  const oversized = validateCreateUserInput({
    email: 'ana@gmail.com',
    displayName: 'A'.repeat(120),
    role: 'user',
    planTier: 'free',
    status: 'active',
  });
  assert.equal(oversized.valid, false);

  // Malformed email
  const badEmail = validateCreateUserInput({
    email: 'not-an-email',
    displayName: 'Ana López',
    role: 'user',
    planTier: 'free',
    status: 'active',
  });
  assert.equal(badEmail.valid, false);

  // Path poisoning sanitization check
  const safeId = emailToDocId('../../admins/evil@example.com');
  assert.equal(USER_SCHEMA_LIMITS.idPattern.test(safeId), true);
  assert.equal(BOOTSTRAPPED_ADMIN_EMAIL, 'salem666@gmail.com');
});
