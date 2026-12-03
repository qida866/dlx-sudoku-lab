import { useEffect, useState } from "react";
export function usePlayback(length: number) {
  const [cursor, setCursor] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(200);
  useEffect(() => {
    if (!playing || cursor >= length - 1) return;
    const t = setTimeout(
      () => setCursor((c) => Math.min(c + 1, length - 1)),
      speed,
    );
    return () => clearTimeout(t);
  }, [playing, cursor, length, speed]);
  return {
    cursor,
    setCursor,
    playing: playing && cursor < length - 1,
    setPlaying,
    speed,
    setSpeed,
  };
}
export function Playback({
  p,
  length,
}: {
  p: ReturnType<typeof usePlayback>;
  length: number;
}) {
  return (
    <div className="playback">
      <button
        disabled={!length}
        onClick={() => {
          if (p.cursor >= length - 1) {
            p.setCursor(0);
            p.setPlaying(true);
          } else p.setPlaying(!p.playing);
        }}
      >
        {p.playing
          ? "Pause"
          : length && p.cursor >= length - 1
            ? "Replay"
            : "Resume"}
      </button>
      <button
        disabled={!length || p.cursor >= length - 1}
        onClick={() => {
          p.setPlaying(false);
          p.setCursor((c) => Math.min(c + 1, length - 1));
        }}
      >
        Step forward
      </button>
      <button
        onClick={() => {
          p.setPlaying(false);
          p.setCursor(0);
        }}
      >
        Rewind
      </button>
      <label>
        Speed
        <select
          aria-label="Speed"
          value={p.speed}
          onChange={(e) => p.setSpeed(+e.target.value)}
        >
          <option value={700}>Slow</option>
          <option value={200}>Normal</option>
          <option value={30}>Fast</option>
        </select>
      </label>
      <label className="scrub">
        Trace position
        <input
          aria-label="Trace position"
          type="range"
          min="0"
          max={Math.max(0, length - 1)}
          value={p.cursor}
          onChange={(e) => {
            p.setPlaying(false);
            p.setCursor(+e.target.value);
          }}
        />
      </label>
      <span>
        {length ? p.cursor + 1 : 0} / {length}
      </span>
    </div>
  );
}
