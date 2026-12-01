/** Synthesised office ambience. Nothing is loaded: every sound is made with WebAudio. */
let context: AudioContext | undefined;
let hiss: { source: AudioBufferSourceNode; gain: GainNode } | undefined;

function noiseBuffer(audio: AudioContext, seconds: number): AudioBuffer {
	const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
	const data = buffer.getChannelData(0);
	for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
	return buffer;
}

function burst(frequency: number, seconds: number, volume: number, type: BiquadFilterType): void {
	if (!context) return;
	const source = context.createBufferSource();
	source.buffer = noiseBuffer(context, seconds);
	const filter = context.createBiquadFilter();
	filter.type = type;
	filter.frequency.value = frequency;
	const gain = context.createGain();
	gain.gain.setValueAtTime(volume, context.currentTime);
	gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + seconds);
	source.connect(filter).connect(gain).connect(context.destination);
	source.start();
}

/** Turns the gas mantle's hiss on or off. Must first be called from a user gesture. */
export function setAmbience(on: boolean): void {
	if (!on) {
		hiss?.gain.gain.setTargetAtTime(0, context?.currentTime ?? 0, 0.3);
		hiss?.source.stop((context?.currentTime ?? 0) + 1);
		hiss = undefined;
		return;
	}
	context ??= new AudioContext();
	void context.resume();
	if (hiss) return;
	const source = context.createBufferSource();
	source.buffer = noiseBuffer(context, 4);
	source.loop = true;
	const filter = context.createBiquadFilter();
	filter.type = 'bandpass';
	filter.frequency.value = 5200;
	filter.Q.value = 0.6;
	const gain = context.createGain();
	gain.gain.value = 0;
	gain.gain.setTargetAtTime(0.012, context.currentTime, 1.5);
	source.connect(filter).connect(gain).connect(context.destination);
	source.start();
	hiss = { source, gain };
}

export type Cue = 'paper' | 'stamp' | 'slip' | 'bell';

/** Plays a short cue if ambience is running. */
export function playCue(cue: Cue): void {
	if (!context || !hiss) return;
	if (cue === 'paper') burst(2400, 0.18, 0.05, 'highpass');
	if (cue === 'slip') burst(3800, 0.06, 0.04, 'highpass');
	if (cue === 'stamp') {
		burst(140, 0.25, 0.5, 'lowpass');
		burst(900, 0.05, 0.12, 'bandpass');
	}
	if (cue === 'bell') {
		const oscillator = context.createOscillator();
		const gain = context.createGain();
		oscillator.frequency.value = 392;
		gain.gain.setValueAtTime(0.05, context.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.5);
		oscillator.connect(gain).connect(context.destination);
		oscillator.start();
		oscillator.stop(context.currentTime + 2.6);
	}
}
