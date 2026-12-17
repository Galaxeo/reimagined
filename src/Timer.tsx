import { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Settings } from "lucide-react";
import "./App.css";

type Beep = { at: number; freq: number; repeatEvery?: number };
type TimerMode = "twoMark" | "threeMark";

// each preset rings low -> high; the last mark repeats until stopped or capped
const TIMER_MODES: Record<TimerMode, { label: string; beeps: Beep[] }> = {
  twoMark: {
    label: "Two marks",
    beeps: [
      { at: 10, freq: 660 },
      { at: 17, freq: 1031, repeatEvery: 1000 },
    ],
  },
  threeMark: {
    label: "Three marks",
    beeps: [
      { at: 3, freq: 660 },
      { at: 10, freq: 825 },
      { at: 17, freq: 1031, repeatEvery: 1000 },
    ],
  },
};

const DOUBLE_TAP_MS = 300;

// a low bell when a two-mark run is cut short, well below the 660Hz first mark
const EARLY_STOP_FREQ = 330;

// an emote shows when the stopped clock reads exactly one of these
const FUNNY_NUMBERS = [
  { shown: "6.66", emote: "\ud83d\ude08 \ud83d\udd25" },
  { shown: "4.20", emote: "\ud83c\udf3f \ud83d\udca8" },
  { shown: "6.70", emote: "\ud83d\ude4c 6-7" },
  { shown: "6.90", emote: "\ud83d\ude0f \ud83d\udc4c" },
];

function funnyNumberAt(seconds: number) {
  const shown = seconds.toFixed(2); // match what the clock displays
  return FUNNY_NUMBERS.find((funny) => funny.shown === shown) ?? null;
}

type ControlMode = "toggle" | "doubleTap";
type FinalBeep = "keepGoing" | "threeTimes";

const FINAL_BEEP_COUNT = 3;

// beeps are queued on the audio clock this far ahead, so they still ring when the
// tab is hidden and the browser has paused animation frames and throttled timers
const SCHEDULE_AHEAD_S = 120;
const TOP_UP_EVERY_MS = 5000;

type Ring = { at: number; freq: number };

// every ring whose time falls in [from, until), in timer seconds
function ringsBetween(beeps: Beep[], finalBeep: FinalBeep, from: number, until: number) {
  const rings: Ring[] = [];
  for (const { at, freq, repeatEvery } of beeps) {
    if (!repeatEvery) {
      if (at >= from && at < until) rings.push({ at, freq });
      continue;
    }
    const step = repeatEvery / 1000;
    const maxRings = finalBeep === "threeTimes" ? FINAL_BEEP_COUNT : Infinity;
    for (let k = Math.max(0, Math.ceil((from - at) / step - 1e-9)); k < maxRings; k++) {
      const t = at + k * step;
      if (t >= until) break;
      rings.push({ at: t, freq });
    }
  }
  return rings;
}

const selectStyle = {
  padding: "6px 10px",
  fontSize: "14px",
  borderRadius: "4px",
  cursor: "pointer",
} as const;

export default function Timer() {
  const navigate = useNavigate();
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [controlMode, setControlMode] = useState<ControlMode>("toggle");
  const [finalBeep, setFinalBeep] = useState<FinalBeep>("threeTimes");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [timerMode, setTimerMode] = useState<TimerMode>("twoMark");
  const [emote, setEmote] = useState<string | null>(null);

  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const flashTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // tones queued on the audio clock, so a stop or seek can silence them
  const scheduledRef = useRef<Set<AudioNode>>(new Set());
  const scheduledUntilRef = useRef(0); // timer seconds up to which rings are queued
  const topUpRef = useRef<NodeJS.Timeout | null>(null);
  const lastTickRef = useRef(0); // timer seconds at the previous frame, for the flash
  // mirrored in refs so the key listener never has to be torn down and re-bound
  const isRunningRef = useRef(false);
  const controlModeRef = useRef<ControlMode>(controlMode);
  const lastSpaceRef = useRef(0);
  const finalBeepRef = useRef<FinalBeep>(finalBeep);

  const beeps = TIMER_MODES[timerMode].beeps;
  const beepsRef = useRef<Beep[]>(beeps);
  const timerModeRef = useRef<TimerMode>(timerMode);
  const finalAt = beeps[beeps.length - 1].at;

  // layout effect so the refs are current before any key handler or effect reads them
  useLayoutEffect(() => {
    controlModeRef.current = controlMode;
    finalBeepRef.current = finalBeep;
    beepsRef.current = beeps;
    timerModeRef.current = timerMode;
  });

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const AudioCtx =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioRef.current = new AudioCtx();
    }
    const ctx = audioRef.current;
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }, []);

  const flash = useCallback(() => {
    setIsFlashing(true);
    if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = setTimeout(() => setIsFlashing(false), 300);
  }, []);

  // plays a bell at audio-clock time `when` (now if omitted or already past)
  const playTone = useCallback((freq: number, when = 0) => {
    const ctx = getAudio();
    const now = Math.max(when, ctx.currentTime);

    // rolls off the top end so the tone stays warm rather than piercing
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2200;

    // gentle makeup gain: keeps it audible without adding harsh harmonics
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 8;
    tone.connect(comp);
    comp.connect(ctx.destination);
    scheduledRef.current.add(comp);

    // bell-like: sine partials, the higher ones quieter and dying away faster
    const partials = [
      { ratio: 1, level: 1, decay: 0.9 },
      { ratio: 1.5, level: 0.45, decay: 0.5 },
      { ratio: 2, level: 0.18, decay: 0.3 },
    ];
    for (const { ratio, level, decay } of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * ratio;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.02); // soft attack, no click
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(tone);
      osc.start(now);
      osc.stop(now + decay + 0.02);
      if (ratio === 1) {
        // the fundamental rings longest: once it ends, the whole bell is done
        osc.onended = () => {
          comp.disconnect();
          scheduledRef.current.delete(comp);
        };
      }
    }
  }, [getAudio]);

  const cancelScheduled = useCallback(() => {
    for (const node of scheduledRef.current) node.disconnect();
    scheduledRef.current.clear();
    if (topUpRef.current) {
      clearInterval(topUpRef.current);
      topUpRef.current = null;
    }
  }, []);

  // queues every ring due in the next SCHEDULE_AHEAD_S seconds not already queued
  const topUp = useCallback(() => {
    if (!isRunningRef.current) return;
    const ctx = getAudio();
    const seconds = (performance.now() - startRef.current) / 1000;
    const until = seconds + SCHEDULE_AHEAD_S;
    const rings = ringsBetween(beepsRef.current, finalBeepRef.current, scheduledUntilRef.current, until);
    for (const { at, freq } of rings) playTone(freq, ctx.currentTime + (at - seconds));
    scheduledUntilRef.current = until;
  }, [getAudio, playTone]);

  // drops whatever is queued and re-queues from `seconds` on the timer
  const scheduleFrom = useCallback((seconds: number) => {
    cancelScheduled();
    scheduledUntilRef.current = seconds;
    lastTickRef.current = seconds;
    topUp();
    // only the endless final beep can outrun the window, but topping up is cheap
    topUpRef.current = setInterval(topUp, TOP_UP_EVERY_MS);
  }, [cancelScheduled, topUp]);

  // arrow keys nudge the clock; the beeps re-queue so they match the new time
  const seek = useCallback((deltaMs: number) => {
    if (!isRunningRef.current) return;
    const now = performance.now();
    startRef.current = Math.min(startRef.current - deltaMs, now);
    const seconds = (now - startRef.current) / 1000;
    setElapsed(seconds);
    scheduleFrom(seconds);
  }, [scheduleFrom]);

  // draws the clock and flashes on each ring; the sound itself is already queued
  const tick = useCallback(function tick() {
    const seconds = (performance.now() - startRef.current) / 1000;
    setElapsed(seconds);
    if (ringsBetween(beepsRef.current, finalBeepRef.current, lastTickRef.current, seconds).length) {
      flash();
    }
    lastTickRef.current = seconds;
    rafRef.current = requestAnimationFrame(tick);
  }, [flash]);

  const start = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startRef.current = performance.now();
    setElapsed(0);
    setEmote(null);
    setIsRunning(true);
    isRunningRef.current = true;
    scheduleFrom(0);
    rafRef.current = requestAnimationFrame(tick);
  }, [tick, scheduleFrom]);

  const pausedAtRef = useRef(0); // ms elapsed at the moment of stop

  const stop = useCallback(() => {
    cancelScheduled();
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (isRunningRef.current) {
      const ms = performance.now() - startRef.current;

      // two-mark only: stopping before the first mark gets a low "too early" bell
      if (timerModeRef.current === "twoMark" && ms / 1000 < beepsRef.current[0].at) {
        playTone(EARLY_STOP_FREQ);
        flash();
      }

      const hit = funnyNumberAt(ms / 1000);
      if (hit) setEmote(hit.emote);
      setElapsed(ms / 1000);
      pausedAtRef.current = ms;
    }
    setIsRunning(false);
    isRunningRef.current = false;
  }, [playTone, flash, cancelScheduled]);

  const resume = useCallback(() => {
    if (isRunningRef.current || pausedAtRef.current <= 0) return; // nothing to resume
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    setEmote(null);
    startRef.current = performance.now() - pausedAtRef.current; // continue from where we stopped
    setIsRunning(true);
    isRunningRef.current = true;
    scheduleFrom(pausedAtRef.current / 1000);
    rafRef.current = requestAnimationFrame(tick);
  }, [tick, scheduleFrom]);

  useEffect(() => {
    // swapping presets mid-run re-queues the new marks against the current time
    if (isRunningRef.current) seek(0);
  }, [timerMode, finalBeep, seek]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        e.preventDefault();
        seek(e.code === "ArrowRight" ? 1000 : -1000);
        return;
      }
      if (e.code === "KeyR") {
        if (e.repeat) return;
        if (isRunningRef.current) stop();
        else resume();
        return;
      }
      if (e.code !== "Space") return;
      e.preventDefault();
      if (e.repeat) return; // holding space shouldn't machine-gun restarts

      if (controlModeRef.current === "toggle") {
        if (isRunningRef.current) stop();
        else start();
        return;
      }

      // doubleTap: a single tap always (re)starts, two quick taps stop
      const now = performance.now();
      const isDoubleTap = now - lastSpaceRef.current < DOUBLE_TAP_MS;
      lastSpaceRef.current = isDoubleTap ? 0 : now;
      if (isDoubleTap) {
        stop();
        setElapsed(0);
        setEmote(null);
      } else {
        start();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [start, stop, resume, seek]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
      if (topUpRef.current) clearInterval(topUpRef.current);
      audioRef.current?.close();
    };
  }, []);

  return (
    <>
      <div
        className="topLeftLogo"
        style={{
          position: "absolute",
          top: 30,
          left: 30,
          fontSize: "13px",
        }}
        onClick={() => {
          navigate("/");
        }}
      >
        c\w
      </div>
      <div
        style={{
          position: "absolute",
          top: 30,
          right: 30,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 12,
          zIndex: 999,
        }}
      >
        <Settings
          size={18}
          className="workInfoClose"
          aria-label="settings"
          onClick={(e) => {
            setSettingsOpen((open) => !open);
            e.currentTarget.blur();
          }}
          style={{
            transform: settingsOpen ? "rotate(60deg)" : "none",
            transition: "transform 0.2s ease-in-out",
          }}
        />

        {settingsOpen && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              padding: 12,
              borderRadius: 4,
              backgroundColor: "var(--overlay)",
            }}
          >
            <select
              value={controlMode}
              onChange={(e) => {
                setControlMode(e.target.value as ControlMode);
                e.target.blur(); // otherwise space would reopen the dropdown
              }}
              style={selectStyle}
            >
              <option value="toggle">space toggles</option>
              <option value="doubleTap">double tap to stop</option>
            </select>

            <select
              value={timerMode}
              onChange={(e) => {
                setTimerMode(e.target.value as TimerMode);
                e.target.blur();
              }}
              style={selectStyle}
            >
              {(Object.keys(TIMER_MODES) as TimerMode[]).map((mode) => (
                <option key={mode} value={mode}>
                  {TIMER_MODES[mode].label} ({TIMER_MODES[mode].beeps.map((b) => b.at).join(" / ")})
                </option>
              ))}
            </select>

            <select
              value={finalBeep}
              onChange={(e) => {
                setFinalBeep(e.target.value as FinalBeep);
                e.target.blur();
              }}
              style={selectStyle}
            >
              <option value="keepGoing">{finalAt}s beep keeps going</option>
              <option value="threeTimes">{finalAt}s beep x3</option>
            </select>
          </div>
        )}
      </div>
      <div
        style={{
          marginTop: "10vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          height: "70vh",
          gap: 10,
        }}
      >
        <h1
          className="middleLogo"
          onClick={() => {
            start();
          }}
          style={{
            fontSize: "30vh",
            color: isFlashing ? "var(--flash)" : "inherit",
            transition: "color 0.1s ease-in-out",
            lineHeight: 1,
            margin: 0,
            padding: 0,
          }}
        >
          {elapsed.toFixed(2)}
        </h1>
        {emote && (
          <p className="middleLogo" style={{ fontSize: "4vh", margin: 0, padding: 0 }}>
            {emote}
          </p>
        )}
        <p
          className="middleLogo workInfoClose"
          onClick={() => {
            if (isRunning) stop();
            else start();
          }}
        >
          {isRunning ? "stop" : "start"}
        </p>
        <p className="middleLogo" style={{ fontSize: "13px", opacity: 0.6 }}>
          {controlMode === "toggle"
            ? "space starts / stops \u2014 space again restarts"
            : "space starts / restarts \u2014 double tap space to stop"}
        </p>
        <p className="middleLogo" style={{ fontSize: "13px", opacity: 0.6 }}>
          {"\u2190 \u2192 nudge one second \u2014 r stops / resumes"}
        </p>
      </div>
    </>
  );
}
