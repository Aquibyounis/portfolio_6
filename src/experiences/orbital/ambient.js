export function ventilation() {
    const audio = new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = audio.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = audio.createBiquadFilter();
    filter.frequency.value = 460;
    const gain = audio.createGain();
    gain.gain.value = 0.062;
    const pulse = audio.createOscillator();
    pulse.frequency.value = 0.19;
    const amount = audio.createGain();
    amount.gain.value = 0.043;
    pulse.connect(amount).connect(gain.gain);
    noise.connect(filter).connect(gain).connect(audio.destination);
    pulse.start();
    noise.start();
    return () => audio.close();
}
