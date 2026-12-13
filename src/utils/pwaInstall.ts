export type InstallPlatform = 'ios' | 'android' | 'desktop';

export type InstallActionMode =
  | 'installed'
  | 'native'
  | 'ios-guide'
  | 'iframe-guide'
  | 'browser-guide';

export interface InstallDetectionInput {
  userAgent: string;
  isStandalone: boolean;
  hasDeferredPrompt: boolean;
  isInIframe: boolean;
}

export function detectInstallPlatform(userAgent: string): InstallPlatform {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return 'ios';
  }
  if (/android/.test(ua)) {
    return 'android';
  }
  return 'desktop';
}

export function resolveInstallActionMode(
  input: InstallDetectionInput
): InstallActionMode {
  if (input.isStandalone) {
    return 'installed';
  }
  if (input.hasDeferredPrompt) {
    return 'native';
  }
  if (input.isInIframe) {
    return 'iframe-guide';
  }
  const platform = detectInstallPlatform(input.userAgent);
  if (platform === 'ios') {
    return 'ios-guide';
  }
  return 'browser-guide';
}
