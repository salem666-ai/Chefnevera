import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectInstallPlatform,
  resolveInstallActionMode,
} from './pwaInstall';

test('detectInstallPlatform identifies iOS, Android, and Desktop user agents', () => {
  assert.equal(
    detectInstallPlatform(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15'
    ),
    'ios'
  );
  assert.equal(
    detectInstallPlatform(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0.0.0'
    ),
    'android'
  );
  assert.equal(
    detectInstallPlatform(
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124.0.0.0'
    ),
    'desktop'
  );
});

test('resolveInstallActionMode returns installed when running in standalone mode', () => {
  assert.equal(
    resolveInstallActionMode({
      userAgent: 'Android',
      isStandalone: true,
      hasDeferredPrompt: true,
      isInIframe: false,
    }),
    'installed'
  );
});

test('resolveInstallActionMode prefers native prompt when available', () => {
  assert.equal(
    resolveInstallActionMode({
      userAgent: 'Linux x86_64 Chrome',
      isStandalone: false,
      hasDeferredPrompt: true,
      isInIframe: false,
    }),
    'native'
  );
});

test('resolveInstallActionMode returns ios-guide for iOS Safari without native prompt', () => {
  assert.equal(
    resolveInstallActionMode({
      userAgent: 'iPhone Safari',
      isStandalone: false,
      hasDeferredPrompt: false,
      isInIframe: false,
    }),
    'ios-guide'
  );
});

test('resolveInstallActionMode returns iframe-guide when embedded without native prompt', () => {
  assert.equal(
    resolveInstallActionMode({
      userAgent: 'Linux x86_64 Chrome',
      isStandalone: false,
      hasDeferredPrompt: false,
      isInIframe: true,
    }),
    'iframe-guide'
  );
});

test('resolveInstallActionMode returns browser-guide for desktop/android when prompt not fired', () => {
  assert.equal(
    resolveInstallActionMode({
      userAgent: 'Android Chrome',
      isStandalone: false,
      hasDeferredPrompt: false,
      isInIframe: false,
    }),
    'browser-guide'
  );
});
