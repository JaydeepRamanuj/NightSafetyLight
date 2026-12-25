import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// State that survives restarts. `ready` turns true once the saved value is in,
// or straight away with the defaults if it can't be read.
export default function useStored(key, defaults) {
  const [value, setValue] = useState(defaults);
  const [ready, setReady] = useState(false);
  const latest = useRef(defaults);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw) {
          latest.current = { ...defaults, ...JSON.parse(raw) };
          setValue(latest.current);
        }
      })
      .catch((e) => console.warn(`Couldn't read ${key}`, e))
      .finally(() => setReady(true));
  }, []);

  const update = useCallback(
    (change) => {
      const next = typeof change === "function" ? change(latest.current) : { ...latest.current, ...change };
      latest.current = next;
      setValue(next);
      AsyncStorage.setItem(key, JSON.stringify(next)).catch((e) => console.warn(`Couldn't save ${key}`, e));
    },
    [key],
  );

  return [value, update, ready];
}
