let audioCtx: AudioContext | null = null;

async function getCtx(): Promise<AudioContext> {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
        await audioCtx.resume();
    }
    return audioCtx;
}

export function primeAudio() {
    getCtx().catch(() => {});
}

async function playTone(
    frequency: number,
    duration: number,
    volume: number,
    type: OscillatorType = "sine",
) {
    try {
        const ctx = await getCtx();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
        gainNode.gain.setValueAtTime(volume, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + duration,
        );

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
        console.warn("Audio play failed", e);
    }
}

export function playWorkComplete(volume: number) {
    if (volume === 0) return;
    const v = volume * 0.4;
    setTimeout(() => playTone(523, 0.15, v), 0);
    setTimeout(() => playTone(659, 0.15, v), 150);
    setTimeout(() => playTone(784, 0.3, v), 300);
}

export function playBreakComplete(volume: number) {
    if (volume === 0) return;
    const v = volume * 0.4;
    setTimeout(() => playTone(784, 0.15, v), 0);
    setTimeout(() => playTone(659, 0.15, v), 150);
    setTimeout(() => playTone(523, 0.3, v), 300);
}

export function playSessionComplete(volume: number) {
    if (volume === 0) return;
    const v = volume * 0.4;
    setTimeout(() => playTone(523, 0.1, v), 0);
    setTimeout(() => playTone(659, 0.1, v), 100);
    setTimeout(() => playTone(784, 0.1, v), 200);
    setTimeout(() => playTone(1047, 0.4, v), 300);
}

export function playAbandon(volume: number) {
    if (volume === 0) return;
    playTone(200, 0.3, volume * 0.3, "sawtooth");
}

export function playSkip(volume: number) {
    if (volume === 0) return;
    playTone(440, 0.08, volume * 0.2, "square");
}
