export const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// BGM URL (Royalty free ambient music)
const BGM_URL = 'https://cdn.pixabay.com/audio/2022/08/02/audio_884fe92c21.mp3'; 
let bgmElement = null;

export function initSounds() {
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  if (!bgmElement) {
    bgmElement = new Audio(BGM_URL);
    bgmElement.loop = true;
    bgmElement.volume = 0.3;
  }
}

export function startBGM() {
  if (bgmElement) {
    bgmElement.play().catch(e => console.log("Audio play failed (interaction required):", e));
  }
}

export function stopBGM() {
  if (bgmElement) {
    bgmElement.pause();
    bgmElement.currentTime = 0;
  }
}

export function playBreakSound() {
  if (!audioCtx) return;
  
  // Create a short burst of noise for "block breaking" sound
  const bufferSize = audioCtx.sampleRate * 0.1; // 0.1 seconds
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  // Filter to make it sound more like "thud" or "crunch" than "hiss"
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1000;

  // Envelope
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(2.0, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  
  noise.start();
}
