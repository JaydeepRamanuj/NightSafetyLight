import { useEffect } from "react";
import { useAudioPlayer } from "expo-audio";

const SOURCES = {
  chirp: require("../../assets/sounds/chirp.wav"),
  alarm: require("../../assets/sounds/alarm.wav"),
  ring: require("../../assets/sounds/ring.wav"),
};

const start = (player) => {
  try {
    // play() can return a promise on the web, where autoplay may be refused.
    player.play()?.catch?.(() => {});
  } catch (e) {
    console.warn("Couldn't play sound", e);
  }
};

// Loops a sound while `on`. With `every`, replays it at that interval instead.
export default function useSound(name, on, every) {
  const player = useAudioPlayer(SOURCES[name]);

  useEffect(() => {
    if (!on) return;
    player.loop = !every;
    const again = () => {
      player.seekTo(0)?.catch?.(() => {});
      start(player);
    };
    again();
    const timer = every ? setInterval(again, every) : null;
    return () => {
      clearInterval(timer);
      try {
        player.pause();
      } catch {
        // Already released with the screen.
      }
    };
  }, [player, on, every]);
}
