import { resetLiveState } from "./live-state";
import { resetStudios } from "./studio";
import { clearApiToken } from "./use-api";
import { resetSaved } from "./wishlist";

export function clearClientSession() {
  clearApiToken();
  resetSaved();
  resetLiveState();
  resetStudios();
}
