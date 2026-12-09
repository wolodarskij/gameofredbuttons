// The sound effects of a fight, made with the Web Audio API. There are no sound files.
// The browser permits sound only after the first click or key press, so unlock() makes the audio context.

// Seconds, hertz and gain values of each sound.
const SOUND = {
    MASTER: 0.5,
    // The gain of a sound of the other side in the one-view layout.
    FAR: 0.55,
    // The pan of side 0 and side 1 in the split-screen layout.
    PAN: [-0.6, 0.6],
    PRESS: { TIME: 0.09, FREQ: 150, END_FREQ: 55, GAIN: 0.9, CLICK: 0.35, CLICK_CUTOFF: 3000, CLICK_END_CUTOFF: 800 },
    MALFUNCTION: { TIME: 0.45, FREQ: 190, END_FREQ: 48, GAIN: 0.4 },
    STAGE: { TIME: 0.11, BASE: 440, STEP: 1.122, GAP: 0.08, GAIN: 0.28 },
    ALARM: { TIME: 0.16, LOW: 620, HIGH: 880, COUNT: 6, GAIN: 0.22 },
    BLAST: { TIME: 3.2, CUTOFF: 2400, END_CUTOFF: 60, RUMBLE: 62, END_RUMBLE: 28, GAIN: 1.0 }
};

export class Sound {
    constructor() {
        this.enabled = true;
        this.context = null;
        this.master = null;
        this.noise = null;
        this.held = false;
        // "solo": the sounds of side 1 are quieter. "split": each side has its own ear.
        this.layout = "solo";
    }

    // Call this in a click or a key press.
    unlock() {
        if (this.context) {
            if (this.context.state === "suspended" && !this.held) this.context.resume();
            return;
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = this.enabled ? SOUND.MASTER : 0;
        this.master.connect(this.context.destination);
        this.noise = this.makeNoise();
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (this.master) this.master.gain.value = enabled ? SOUND.MASTER : 0;
    }

    setLayout(layout) {
        this.layout = layout;
    }

    // Stops all sound while a fight pauses, and starts it again.
    hold(held) {
        this.held = held;
        if (!this.context) return;
        if (held) this.context.suspend(); else this.context.resume();
    }

    // Two seconds of white noise.
    makeNoise() {
        const length = this.context.sampleRate * 2;
        const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    // The output of the sounds of one side: a gain, and a pan in the split-screen layout.
    output(side, gain) {
        const context = this.context;
        const node = context.createGain();
        node.gain.value = gain * (this.layout === "solo" && side === 1 ? SOUND.FAR : 1);
        if (this.layout === "split" && context.createStereoPanner) {
            const panner = context.createStereoPanner();
            panner.pan.value = SOUND.PAN[side];
            node.connect(panner);
            panner.connect(this.master);
        } else {
            node.connect(this.master);
        }
        return node;
    }

    ready() {
        return this.enabled && this.context && this.context.state === "running";
    }

    // One tone with a fall of its pitch and a fade to silence.
    tone(out, type, start, time, freq, endFreq, gain) {
        const context = this.context;
        const oscillator = context.createOscillator();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, start);
        if (endFreq !== freq) oscillator.frequency.exponentialRampToValueAtTime(endFreq, start + time);
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(gain, start);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + time);
        oscillator.connect(envelope);
        envelope.connect(out);
        oscillator.start(start);
        oscillator.stop(start + time);
    }

    // Noise through a low-pass filter. The filter closes with time.
    burst(out, start, time, cutoff, endCutoff, gain) {
        const context = this.context;
        const source = context.createBufferSource();
        source.buffer = this.noise;
        source.loop = true;
        const filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(cutoff, start);
        filter.frequency.exponentialRampToValueAtTime(endCutoff, start + time);
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(gain, start);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + time);
        source.connect(filter);
        filter.connect(envelope);
        envelope.connect(out);
        source.start(start);
        source.stop(start + time);
    }

    // A button goes down: a short low knock with a click.
    press(side) {
        if (!this.ready()) return;
        const s = SOUND.PRESS;
        const now = this.context.currentTime;
        const out = this.output(side, s.GAIN);
        this.tone(out, "sine", now, s.TIME, s.FREQ, s.END_FREQ, 1);
        this.burst(out, now, s.TIME / 2, s.CLICK_CUTOFF, s.CLICK_END_CUTOFF, s.CLICK);
    }

    // A malfunction: a buzz that falls.
    malfunction(side) {
        if (!this.ready()) return;
        const s = SOUND.MALFUNCTION;
        this.tone(this.output(side, s.GAIN), "sawtooth", this.context.currentTime, s.TIME, s.FREQ, s.END_FREQ, 1);
    }

    // A new growth stage: two short tones. A later stage sounds higher.
    stage(side, stage) {
        if (!this.ready()) return;
        const s = SOUND.STAGE;
        const now = this.context.currentTime;
        const out = this.output(side, s.GAIN);
        const freq = s.BASE * Math.pow(s.STEP, stage * 2);
        this.tone(out, "triangle", now, s.TIME, freq, freq, 1);
        this.tone(out, "triangle", now + s.GAP, s.TIME, freq * 1.5, freq * 1.5, 1);
    }

    // The dead hand: an alarm of two tones.
    alarm(side) {
        if (!this.ready()) return;
        const s = SOUND.ALARM;
        const now = this.context.currentTime;
        const out = this.output(side, s.GAIN);
        for (let i = 0; i < s.COUNT; i++) {
            const freq = i % 2 === 0 ? s.HIGH : s.LOW;
            this.tone(out, "square", now + i * s.TIME, s.TIME, freq, freq, 1);
        }
    }

    // A blast: a roar that gets dull, and a low rumble.
    blast(side) {
        if (!this.ready()) return;
        const s = SOUND.BLAST;
        const now = this.context.currentTime;
        const out = this.output(side, s.GAIN);
        this.burst(out, now, s.TIME, s.CUTOFF, s.END_CUTOFF, 1);
        this.tone(out, "sine", now, s.TIME * 0.8, s.RUMBLE, s.END_RUMBLE, 0.9);
    }
}
