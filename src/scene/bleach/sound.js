import { update } from "../store";
let context;
export function toggleSound() {
    if (context) {
        context.close();
        context = null;
    } else {
        context = new AudioContext();
        context.resume();
    }
    update({ audio: !!context });
}
export function cueSound(a, b) {
    if (!context || Math.abs(a - b) > 0.22) return;
    for (const beat of [1.45, 2.68, 4.63, 4.9, 5.16, 7.63]) {
        if (a < beat === b < beat) continue;
        const t = context.currentTime,
            source = context.createBufferSource(),
            filter = context.createBiquadFilter(),
            gain = context.createGain();
        const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.38), context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        source.buffer = buffer;
        filter.frequency.setValueAtTime(beat === 5.16 ? 6400 : 2000, t);
        filter.frequency.exponentialRampToValueAtTime(100, t + 0.36);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        source.connect(filter).connect(gain).connect(context.destination);
        source.start();
    }
}

export function disposeSound() {
    if (context) toggleSound();
}
