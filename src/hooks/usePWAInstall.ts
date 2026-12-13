import { useEffect, useMemo, useState } from 'react';
import {
  detectInstallPlatform,
  resolveInstallActionMode,
  type InstallActionMode,
  type InstallPlatform,
} from '../utils/pwaInstall';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

function checkIsInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    checkIsStandalone()
  );
  const [platform, setPlatform] = useState<InstallPlatform>(() =>
    typeof window !== 'undefined'
      ? detectInstallPlatform(window.navigator.userAgent)
      : 'desktop'
  );
  const [isInIframe, setIsInIframe] = useState<boolean>(() => checkIsInIframe());

  useEffect(() => {
    setIsInstalled(checkIsStandalone());
    setPlatform(detectInstallPlatform(window.navigator.userAgent));
    setIsInIframe(checkIsInIframe());

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  const actionMode: InstallActionMode = useMemo(
    () =>
      resolveInstallActionMode({
        userAgent:
          typeof window !== 'undefined' ? window.navigator.userAgent : '',
        isStandalone: isInstalled,
        hasDeferredPrompt: !!deferredPrompt,
        isInIframe,
      }),
    [deferredPrompt, isInIframe, isInstalled]
  );

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS: platform === 'ios',
    platform,
    isInIframe,
    actionMode,
    install,
  };
}
