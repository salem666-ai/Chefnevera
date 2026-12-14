import test from 'node:test';
import assert from 'node:assert/strict';
import { formatFirebaseAuthError } from './authErrors';

test('formatFirebaseAuthError maps unauthorized-domain with hostname', () => {
  const res = formatFirebaseAuthError(
    { code: 'auth/unauthorized-domain' },
    'localhost'
  );
  assert.equal(res.code, 'auth/unauthorized-domain');
  assert.match(res.message, /localhost/);
  assert.equal(res.suggestNewTab, true);
});

test('formatFirebaseAuthError maps popup-blocked and internal-error with new-tab suggestion', () => {
  const blocked = formatFirebaseAuthError(
    { code: 'auth/popup-blocked' },
    'example.com'
  );
  assert.equal(blocked.suggestNewTab, true);
  assert.match(blocked.message, /bloqueó/i);

  const internal = formatFirebaseAuthError(
    { code: 'auth/internal-error' },
    'example.com'
  );
  assert.equal(internal.suggestNewTab, true);
  assert.match(internal.message, /pestaña nueva/i);
});

test('formatFirebaseAuthError preserves unknown code for diagnostics', () => {
  const res = formatFirebaseAuthError(
    { code: 'auth/custom-failure' },
    'example.com'
  );
  assert.match(res.message, /auth\/custom-failure/);
  assert.equal(res.suggestNewTab, true);
});
