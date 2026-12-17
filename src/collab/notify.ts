// Alerte d’invitation : son court, vibration (Android) et notification système si l’application est en arrière-plan.
export type NotifState = 'default' | 'granted' | 'denied' | 'unsupported';

export function notificationState(): NotifState {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission as NotifState;
}

export async function requestNotifications(): Promise<NotifState> {
  if (typeof Notification === 'undefined') return 'unsupported';
  try {
    return (await Notification.requestPermission()) as NotifState;
  } catch {
    return notificationState();
  }
}

let audio: AudioContext | null = null;
function beep() {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    [660, 880].forEach((f, k) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + k * 0.16);
      g.gain.exponentialRampToValueAtTime(0.18, t + k * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.16 + 0.15);
      o.connect(g).connect(audio!.destination);
      o.start(t + k * 0.16);
      o.stop(t + k * 0.16 + 0.16);
    });
  } catch {
    /* son indisponible */
  }
}

export async function alertInvitation(title: string, body: string, url: string) {
  beep();
  try {
    navigator.vibrate?.([120, 80, 120]);
  } catch {
    /* pas de vibreur */
  }
  if (document.visibilityState === 'visible' || notificationState() !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(title, { body, icon: './icon-192.png', tag: url, data: { url } });
    else new Notification(title, { body, icon: './icon-192.png', tag: url });
  } catch {
    /* notifications système indisponibles */
  }
}
