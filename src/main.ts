import {initFrogs} from "./game/legacy.js";
import {registerServiceWorker} from "./pwa/register.ts";

// Boots the page in parts: the game and the service worker for offline play. Each part starts on its own, so a failure
// in one leaves the other working.
const parts = [initFrogs, registerServiceWorker];
for (const part of parts)
{
	try
	{
		part();
	}
	catch (error)
	{
		reportError(error);
	}
}
