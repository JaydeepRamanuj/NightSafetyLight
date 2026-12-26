import { useEffect, useState } from "react";
import { frameAt } from "../lib/patterns";

// The frame showing right now, re-timed from the clock on every step so it
// never drifts.
export default function useFrame(frames, running = true) {
  const [frame, setFrame] = useState(() => frameAt(frames, Date.now()).frame);

  useEffect(() => {
    let timer;
    const step = () => {
      const { frame: current, remaining } = frameAt(frames, Date.now());
      setFrame(current);
      if (running && frames.length > 1) timer = setTimeout(step, Math.max(16, remaining));
    };
    step();
    return () => clearTimeout(timer);
  }, [frames, running]);

  return frame;
}
