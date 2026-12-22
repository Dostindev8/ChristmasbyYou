"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/i18n/client";

/**
 * Música ambiental: caja de música sintetizada en el navegador (Web Audio) con una melodía de
 * dominio público («Jingle Bells», J. Pierpont, 1857). No hay archivos de audio ni licencias de terceros.
 * Nunca suena antes de un clic. La preferencia de silencio se recuerda.
 */

const PREF_KEY = "christmasbyou-audio";
const FADE_S = 1.5;
const LEVEL = 0.2;

const NOTE: Record<string, number> = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, C5: 523.25 };
// [nota, duración en negros]
const MELODY: ReadonlyArray<readonly [string, number]> = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5],
  ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
  ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1],
  ["D4", 2], ["G4", 2],
];
const BEAT_S = 0.62;
const LOOP_GAP_BEATS = 2;

type AudioApi = { playing: boolean; muted: boolean; start: () => void; toggle: () => void };
const Ctx = createContext<AudioApi>({ playing: false, muted: false, start: () => {}, toggle: () => {} });
export const useAudio = () => useContext(Ctx);

type Engine = { ctx: AudioContext; master: GainNode; timer: number; nextTime: number; index: number };

export function AudioProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const engine = useRef<Engine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    try {
      // Lectura de preferencia guardada (solo existe en el cliente).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMuted(localStorage.getItem(PREF_KEY) === "off");
    } catch {
      /* sin almacenamiento: se usa el valor por defecto */
    }
  }, []);

  const scheduleNote = useCallback((e: Engine, name: string, when: number, beats: number) => {
    const { ctx } = e;
    const freq = NOTE[name] ?? 329.63;
    const dur = beats * BEAT_S;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.9, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.9, dur * 1.8));
    const a = ctx.createOscillator();
    a.type = "triangle";
    a.frequency.value = freq;
    const b = ctx.createOscillator();
    b.type = "sine";
    b.frequency.value = freq * 3;
    const bg = ctx.createGain();
    bg.gain.value = 0.12;
    a.connect(g);
    b.connect(bg).connect(g);
    g.connect(e.master);
    a.start(when);
    b.start(when);
    a.stop(when + 2.2);
    b.stop(when + 2.2);
  }, []);

  const tick = useCallback(
    (e: Engine) => {
      // Agenda con antelación (≈0.4 s) para que el reloj de audio mantenga el compás.
      while (e.nextTime < e.ctx.currentTime + 0.4) {
        const [name, beats] = MELODY[e.index]!;
        scheduleNote(e, name, e.nextTime, beats);
        e.nextTime += beats * BEAT_S;
        e.index += 1;
        if (e.index >= MELODY.length) {
          e.index = 0;
          e.nextTime += LOOP_GAP_BEATS * BEAT_S;
        }
      }
    },
    [scheduleNote],
  );

  const run = useCallback(() => {
    try {
      if (!engine.current) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = 0.0001;
        // Eco suave tipo sala pequeña.
        const delay = ctx.createDelay(1);
        delay.delayTime.value = 0.27;
        const fb = ctx.createGain();
        fb.gain.value = 0.28;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 2600;
        master.connect(ctx.destination);
        master.connect(delay);
        delay.connect(lp).connect(fb).connect(delay);
        lp.connect(ctx.destination);
        const e: Engine = { ctx, master, timer: 0, nextTime: ctx.currentTime + 0.1, index: 0 };
        e.timer = window.setInterval(() => tick(e), 120);
        engine.current = e;
      }
      const e = engine.current;
      void e.ctx.resume();
      e.master.gain.cancelScheduledValues(e.ctx.currentTime);
      e.master.gain.setValueAtTime(Math.max(e.master.gain.value, 0.0001), e.ctx.currentTime);
      e.master.gain.exponentialRampToValueAtTime(LEVEL, e.ctx.currentTime + FADE_S);
      setPlaying(true);
    } catch {
      // Si el navegador bloquea el audio, la experiencia continúa sin música.
      setPlaying(false);
    }
  }, [tick]);

  const halt = useCallback(() => {
    const e = engine.current;
    if (!e) return;
    e.master.gain.cancelScheduledValues(e.ctx.currentTime);
    e.master.gain.setValueAtTime(Math.max(e.master.gain.value, 0.0001), e.ctx.currentTime);
    e.master.gain.exponentialRampToValueAtTime(0.0001, e.ctx.currentTime + 0.6);
    window.setTimeout(() => void engine.current?.ctx.suspend(), 700);
    setPlaying(false);
  }, []);

  const start = useCallback(() => {
    // Respeta el silencio elegido: abrir la carta no vuelve a encender la música.
    try {
      if (localStorage.getItem(PREF_KEY) === "off") return;
    } catch {
      /* ignorar */
    }
    run();
  }, [run]);

  const toggle = useCallback(() => {
    if (playing) {
      try {
        localStorage.setItem(PREF_KEY, "off");
      } catch {
        /* ignorar */
      }
      setMuted(true);
      halt();
    } else {
      try {
        localStorage.setItem(PREF_KEY, "on");
      } catch {
        /* ignorar */
      }
      setMuted(false);
      run();
    }
  }, [playing, halt, run]);

  // Pausa con la pestaña oculta.
  useEffect(() => {
    const onVis = () => {
      const e = engine.current;
      if (!e) return;
      if (document.hidden) void e.ctx.suspend();
      else if (playing) void e.ctx.resume();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [playing]);

  useEffect(
    () => () => {
      const e = engine.current;
      if (!e) return;
      window.clearInterval(e.timer);
      void e.ctx.close();
      engine.current = null;
    },
    [],
  );

  const value = useMemo(() => ({ playing, muted, start, toggle }), [playing, muted, start, toggle]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <button
        type="button"
        className="audio-toggle"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? t.audio.mute : t.audio.unmute}
        title={playing ? t.audio.mute : t.audio.unmute}
      >
        {playing ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
      </button>
    </Ctx.Provider>
  );
}
