import BrowserOnly from "@docusaurus/BrowserOnly";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./styles.module.css";

type WorkoutLog = {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  reps: number;
  sets: number;
};

type StoreState = {
  dailyGoal: number;
  targetRepsPerSet: number;
  restSeconds: number;
  soundEnabled: boolean;
  logs: WorkoutLog[];
};

const STORAGE_KEY = "pushup-counter:v1";

const DEFAULT_STATE: StoreState = {
  dailyGoal: 50,
  targetRepsPerSet: 15,
  restSeconds: 45,
  soundEnabled: true,
  logs: [],
};

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function playBeep(freq: number, durationMs: number): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    /* ignore audio errors */
  }
}

function computeStreak(logs: WorkoutLog[]): number {
  const uniqueDates = Array.from(new Set(logs.map((l) => l.date))).sort().reverse();
  if (uniqueDates.length === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  const today = todayKey();
  if (uniqueDates[0] !== today) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (const dateStr of uniqueDates) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    const day = String(cursor.getDate()).padStart(2, "0");
    const expected = `${y}-${m}-${day}`;
    if (dateStr === expected) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function PushupCounterInner() {
  const [store, setStore] = useState<StoreState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  const [currentSetReps, setCurrentSetReps] = useState(0);
  const [sessionReps, setSessionReps] = useState(0);
  const [sessionSets, setSessionSets] = useState(0);
  const [restRemaining, setRestRemaining] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setStore({ ...DEFAULT_STATE, ...JSON.parse(raw) });
      }
    } catch {
      /* ignore corrupted state */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    }
  }, [store, loaded]);

  useEffect(() => {
    if (restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          if (store.soundEnabled) playBeep(880, 260);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining, store.soundEnabled]);

  const countRep = useCallback(() => {
    setRestRemaining(0);
    setCurrentSetReps((prev) => {
      const next = prev + 1;
      if (store.soundEnabled) {
        playBeep(next >= store.targetRepsPerSet ? 740 : 520, next >= store.targetRepsPerSet ? 180 : 80);
      }
      return next;
    });
    setSessionReps((prev) => prev + 1);
  }, [store.soundEnabled, store.targetRepsPerSet]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        countRep();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [countRep]);

  const finishSet = () => {
    if (currentSetReps === 0) return;
    setSessionSets((s) => s + 1);
    setCurrentSetReps(0);
    setRestRemaining(store.restSeconds);
    if (store.soundEnabled) playBeep(660, 200);
  };

  const saveSession = () => {
    if (sessionReps === 0) return;
    const totalSets = sessionSets + (currentSetReps > 0 ? 1 : 0);
    const entry: WorkoutLog = {
      id: `${Date.now()}`,
      date: todayKey(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reps: sessionReps,
      sets: totalSets,
    };
    setStore((prev) => ({ ...prev, logs: [entry, ...prev.logs].slice(0, 60) }));
    setCurrentSetReps(0);
    setSessionReps(0);
    setSessionSets(0);
    setRestRemaining(0);
  };

  const today = todayKey();
  const todayLoggedReps = useMemo(
    () => store.logs.filter((l) => l.date === today).reduce((sum, l) => sum + l.reps, 0),
    [store.logs, today],
  );
  const todayTotal = todayLoggedReps + sessionReps;
  const goalPct = Math.min(100, Math.round((todayTotal / Math.max(1, store.dailyGoal)) * 100));
  const streak = useMemo(() => computeStreak(store.logs), [store.logs]);

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Push-up Counter</h3>
          <p className={styles.subtitle}>
            Place your phone under your chest and tap with your nose — or press <code>Space</code> on desktop.
          </p>
        </div>
        <label style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <input
            type="checkbox"
            checked={store.soundEnabled}
            onChange={(e) => setStore((s) => ({ ...s, soundEnabled: e.target.checked }))}
          />
          Sound cues
        </label>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Today&apos;s Total</div>
          <div className={styles.statValue}>
            {todayTotal} / {store.dailyGoal}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Current Session</div>
          <div className={styles.statValue}>
            {sessionReps} reps ({sessionSets} sets)
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Daily Goal</div>
          <div className={styles.statValue}>{goalPct}%</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Active Streak</div>
          <div className={styles.statValue}>{streak}d</div>
        </div>
      </div>

      <div className={styles.progressTrack} aria-label="Daily push-up goal progress">
        <div className={styles.progressFill} style={{ width: `${goalPct}%` }} />
      </div>

      <button type="button" className={styles.tapPad} onClick={countRep}>
        <span className={styles.repCount}>{currentSetReps}</span>
        <span className={styles.tapHint}>
          Tap anywhere (or press Space) to count a rep · Set target: {store.targetRepsPerSet}
        </span>
      </button>

      {restRemaining > 0 && (
        <div className={styles.restBanner}>
          <span>
            <strong>Rest timer:</strong> {restRemaining}s remaining before your next set
          </span>
          <button type="button" className={styles.btn} onClick={() => setRestRemaining(0)}>
            Skip Rest
          </button>
        </div>
      )}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => {
            if (currentSetReps > 0) {
              setCurrentSetReps((r) => r - 1);
              setSessionReps((r) => Math.max(0, r - 1));
            }
          }}
        >
          -1 Undo
        </button>
        <button type="button" className={styles.btn} onClick={finishSet} disabled={currentSetReps === 0}>
          Finish Set &amp; Rest ({store.restSeconds}s)
        </button>
        <button type="button" className={styles.btnPrimary} onClick={saveSession} disabled={sessionReps === 0}>
          Save Workout ({sessionReps} reps)
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={() => {
            setCurrentSetReps(0);
            setSessionReps(0);
            setSessionSets(0);
            setRestRemaining(0);
          }}
        >
          Reset Session
        </button>
      </div>

      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor="pu-goal">Daily Goal</label>
          <input
            id="pu-goal"
            type="number"
            min={5}
            max={1000}
            value={store.dailyGoal}
            onChange={(e) => setStore((s) => ({ ...s, dailyGoal: Math.max(1, Number(e.target.value) || 1) }))}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="pu-set">Target / Set</label>
          <input
            id="pu-set"
            type="number"
            min={1}
            max={200}
            value={store.targetRepsPerSet}
            onChange={(e) => setStore((s) => ({ ...s, targetRepsPerSet: Math.max(1, Number(e.target.value) || 1) }))}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="pu-rest">Rest (sec)</label>
          <input
            id="pu-rest"
            type="number"
            min={5}
            max={300}
            value={store.restSeconds}
            onChange={(e) => setStore((s) => ({ ...s, restSeconds: Math.max(5, Number(e.target.value) || 30) }))}
          />
        </div>
      </div>

      {store.logs.length > 0 && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem" }}>
            <strong>Recent Workouts</strong>
            <button
              type="button"
              className={styles.btn}
              onClick={() => setStore((s) => ({ ...s, logs: [] }))}
            >
              Clear History
            </button>
          </div>
          <ul className={styles.historyList}>
            {store.logs.slice(0, 10).map((log) => (
              <li key={log.id} className={styles.historyItem}>
                <span>
                  <strong>{log.reps} push-ups</strong> ({log.sets} {log.sets === 1 ? "set" : "sets"})
                </span>
                <span>
                  {log.date} · {log.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function PushupCounter() {
  return <BrowserOnly>{() => <PushupCounterInner />}</BrowserOnly>;
}
