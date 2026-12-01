export interface AudioPlayOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onUnavailable?: () => void;
}

let activeAudioTimer: ReturnType<typeof setTimeout> | null = null;

function pickBestJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const jaVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith('ja') ||
      v.name.toLowerCase().includes('japanese') ||
      v.name.includes('日本語')
  );
  if (jaVoices.length === 0) return null;

  // Prefer natural/local Japanese voices when available
  const preferredNames = ['kyoko', 'otoya', 'nanami', 'haruka', 'google 日本語', 'siri'];
  for (const pref of preferredNames) {
    const match = jaVoices.find((v) => v.name.toLowerCase().includes(pref));
    if (match) return match;
  }
  return jaVoices[0];
}

export function isJapaneseSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakJapanese(text: string, options: AudioPlayOptions = {}): void {
  const { slow = false, onStart, onEnd, onUnavailable } = options;

  if (activeAudioTimer) {
    clearTimeout(activeAudioTimer);
    activeAudioTimer = null;
  }

  if (!isJapaneseSpeechSupported()) {
    onUnavailable?.();
    onEnd?.();
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = slow ? 0.62 : 0.88;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const jaVoice = pickBestJapaneseVoice(voices);
    if (jaVoice) {
      utterance.voice = jaVoice;
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (activeAudioTimer) {
        clearTimeout(activeAudioTimer);
        activeAudioTimer = null;
      }
      onEnd?.();
    };

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    onStart?.();
    synth.speak(utterance);

    // Safety timeout in case headless or mobile browser never fires onend
    activeAudioTimer = setTimeout(finish, slow ? 2200 : 1500);
  } catch {
    onUnavailable?.();
    onEnd?.();
  }
}
