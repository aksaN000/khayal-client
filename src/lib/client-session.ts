import { closeAllChats } from "./chat-dock";
import { setIdentity } from "./identity";
import { resetLiveState } from "./live-state";
import { stopLive } from "./realtime";
import { clearRubai } from "./rubai";
import { resetStudios } from "./studio";
import { clearApiToken } from "./use-api";
import { resetSaved } from "./wishlist";

export function clearClientSession() {
  clearApiToken();
  resetSaved();
  resetLiveState();
  resetStudios();
  stopLive();
  closeAllChats();
  clearRubai();
  setIdentity(null);
}
