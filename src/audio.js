// All sound is synthesised here.
import { daylight, BELOW } from './path.js';
export class Sound {
  start() { if (this.x) { this.x.resume(); return; }
    const x = this.x = new AudioContext(), out = this.out = x.createGain(); out.gain.value = 0.8; out.connect(x.destination);
    const buf = x.createBuffer(1, x.sampleRate * 3, x.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.buf = buf;
    const n = x.createBufferSource(); n.buffer = buf; n.loop = true; this.lp = x.createBiquadFilter(); this.lp.type = 'lowpass'; this.rum = x.createGain(); this.rum.gain.value = 0; n.connect(this.lp).connect(this.rum).connect(out); n.start();
    this.hum = x.createOscillator(); this.hum.type = 'triangle'; this.hg = x.createGain(); this.hg.gain.value = 0; this.hum.connect(this.hg).connect(out); this.hum.start(); this.last = 0; }
  mute(m) { this.muted = m; if (this.x) this.out.gain.setTargetAtTime(m ? 0 : 0.8, this.x.currentTime, 0.05); }
  note(f, t, len, vol, type = 'sine') { const x = this.x, o = x.createOscillator(), g = x.createGain(), n = x.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + 0.02); g.gain.exponentialRampToValueAtTime(0.001, n + len); o.connect(g).connect(this.out); o.start(n); o.stop(n + len + 0.05); }
  chime(up) { if (this.x) (up ? [523, 659, 784] : [784, 587]).forEach((f, i) => { this.note(f, i * 0.2, 0.9, 0.16); this.note(f * 2, i * 0.2, 0.5, 0.04); }); }
  // a small, dignified tuba
  horn(on = true) { if (!this.x) { if (!on) return; this.start(); } const x = this.x, now = x.currentTime;
    if (!on) { const h = this.blow; if (!h) return; this.blow = null; const n = Math.max(now, h.t0 + 0.95), end = n + 0.14; h.g.gain.cancelScheduledValues(n); h.g.gain.setTargetAtTime(0, n, 0.045); h.lp.frequency.setTargetAtTime(240, n, 0.06); h.all.forEach((o) => o.stop(end + 0.25)); return; }
    if (this.blow) return; const lp = x.createBiquadFilter(), g = x.createGain(), wob = x.createOscillator(), deep = x.createGain(), all = [wob], up = now + 0.34; lp.type = 'lowpass'; lp.Q.value = 1.2;
    // a short low note, then the big one, which lasts until you let go
    const f = lp.frequency; f.setValueAtTime(260, now); f.linearRampToValueAtTime(900, now + 0.07); f.exponentialRampToValueAtTime(380, now + 0.3); f.setValueAtTime(300, up); f.linearRampToValueAtTime(1050, up + 0.08); f.exponentialRampToValueAtTime(620, up + 0.7);
    const v = g.gain; v.setValueAtTime(0, now); v.linearRampToValueAtTime(0.3, now + 0.045); v.setValueAtTime(0.26, now + 0.22); v.linearRampToValueAtTime(0.02, now + 0.31); v.setValueAtTime(0.02, up); v.linearRampToValueAtTime(0.3, up + 0.05); v.linearRampToValueAtTime(0.25, up + 0.5);
    wob.frequency.value = 5; deep.gain.setValueAtTime(0, up + 0.7); deep.gain.linearRampToValueAtTime(9, up + 1.8); wob.connect(deep); wob.start(now);
    for (const [k, type] of [[1, 'sawtooth'], [2, 'triangle'], [1.004, 'sawtooth']]) { const o = x.createOscillator(); o.type = type; o.frequency.setValueAtTime(85 * k, now); o.frequency.linearRampToValueAtTime(87.3 * k, now + 0.05); o.frequency.setValueAtTime(127 * k, up); o.frequency.linearRampToValueAtTime(130.8 * k, up + 0.05); deep.connect(o.detune); o.connect(lp); o.start(now); all.push(o); }
    lp.connect(g).connect(this.out); this.blow = { t0: now, g, lp, all }; }
  // Recorded announcements (tools/voice.py), played through the train's ceiling speakers or across a tiled platform.
  room(sec, damp) { const x = this.x, n = x.sampleRate * sec | 0, b = x.createBuffer(2, n, x.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * damp; d[i] = l * Math.pow(1 - i / n, 3); } } const v = x.createConvolver(); v.buffer = b; return v; }
  clip(id) { this.clips ??= new Map(); if (!this.clips.has(id)) this.clips.set(id, fetch(`voice/${id}.mp3`).then((r) => r.arrayBuffer()).then((b) => this.x.decodeAudioData(b))); return this.clips.get(id); }
  async say(id, place = 'car') {
    this.said = id; if (!this.x || this.muted) return; const x = this.x, turn = this.turn = (this.turn || 0) + 1, hall = place !== 'car', open = place !== 'car' && !BELOW.includes(place); let buf; try { buf = await this.clip(id); } catch { return; } if (turn !== this.turn) return;
    if (this.speaking) { this.speaking.gain.setTargetAtTime(0, x.currentTime, 0.08); }
    this.bus ??= { car: this.room(0.35, 0.5), hall: this.room(1.9, 0.35) }; const s = x.createBufferSource(), hp = x.createBiquadFilter(), lp = x.createBiquadFilter(), g = x.createGain(), dry = x.createGain(), wet = x.createGain(), n = x.currentTime + 0.75; s.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 230; lp.type = 'lowpass'; lp.frequency.value = hall ? 3400 : 5600; g.gain.value = 0.62; dry.gain.value = hall ? 0.75 : 0.95; wet.gain.value = open ? 0.16 : hall ? 0.5 : 0.22;
    // two soft notes first, so the voice never appears out of nowhere
    if (hall) [392, 523, 659].forEach((f, i) => this.note(f, i * 0.2, 1.1, 0.07)); else { this.note(659, 0, 0.7, 0.07); this.note(523, 0.28, 0.9, 0.07); } s.connect(hp).connect(lp).connect(g); g.connect(dry).connect(this.out); g.connect(this.bus[hall ? 'hall' : 'car']).connect(wet).connect(this.out); s.start(n); this.speaking = g;
  }
  clack() { const x = this.x, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), n = x.currentTime; s.buffer = this.buf; f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 2; g.gain.setValueAtTime(0.32, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.09); s.connect(f).connect(g).connect(this.out); s.start(n, Math.random() * 2, 0.12); }
  update(train, inside, near = 0.4) { if (!this.x) return; const k = train.v / 11, t = this.x.currentTime, day = daylight(train.s); this.rum.gain.setTargetAtTime(k * (0.16 + 0.2 * (1 - day)) * (inside ? 1 : near), t, 0.1); this.lp.frequency.setTargetAtTime(110 + k * (240 + 260 * (1 - day)), t, 0.1); this.hum.frequency.setTargetAtTime(60 + k * 170, t, 0.08); this.hg.gain.setTargetAtTime((k > 0.02 ? 0.022 : 0) * (inside ? 1 : near), t, 0.15);
    const j = Math.floor(train.s / 13.8); if (j !== this.last && k > 0.05 && (inside || near > 0.3)) { this.last = j; this.clack(); setTimeout(() => this.clack(), Math.min(400, 1700 / train.v)); } }
}
