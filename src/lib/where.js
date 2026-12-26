import { Linking, Platform, Share } from "react-native";
import * as Location from "expo-location";
import { cleanPhone, locationMessage, smsUrl } from "./contact";

const FRESH = 2 * 60 * 1000;
const PATIENCE = 8000;

// Best location we can get quickly, or null. In an emergency a message without
// a location beats no message, so this never throws and never hangs.
const quickLocation = async () => {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return null;
    const recent = await Location.getLastKnownPositionAsync({ maxAge: FRESH, requiredAccuracy: 100 });
    if (recent) return recent.coords;
    const live = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).then((p) => p.coords);
    const giveUp = new Promise((resolve) => setTimeout(resolve, PATIENCE, null));
    const coords = await Promise.race([live, giveUp]);
    return coords ?? (await Location.getLastKnownPositionAsync())?.coords ?? null;
  } catch (e) {
    console.warn("No location", e);
    return null;
  }
};

// Opens a ready-written text to the contact, or the share sheet if there isn't
// one. The person still presses send.
export const sendLocation = async ({ phone, urgent }) => {
  const message = locationMessage({ urgent, coords: await quickLocation() });
  if (cleanPhone(phone)) {
    try {
      await Linking.openURL(smsUrl(phone, message, Platform.OS));
      return;
    } catch (e) {
      console.warn("No SMS app, sharing instead", e);
    }
  }
  await Share.share({ message });
};
