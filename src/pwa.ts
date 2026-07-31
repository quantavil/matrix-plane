export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

export function initPWA(): void {
  // Register Service Worker
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .catch((err) => console.error('Service worker registration failed:', err));
    });
  }

  const installBtn = document.getElementById('install-btn');
  const installDivider = document.getElementById('install-divider');

  const showInstallUI = (): void => {
    installBtn?.classList.remove('hidden');
    installDivider?.classList.remove('hidden');
  };

  const hideInstallUI = (): void => {
    installBtn?.classList.add('hidden');
    installDivider?.classList.add('hidden');
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    showInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hideInstallUI();
  });
}

export async function promptInstallApp(): Promise<void> {
  if (!deferredPrompt) return;
  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      deferredPrompt = null;
      document.getElementById('install-btn')?.classList.add('hidden');
      document.getElementById('install-divider')?.classList.add('hidden');
    }
  } catch (err) {
    console.error('Install prompt error:', err);
  }
}
