import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** True once the component tree has hydrated on the client. */
export function useIsHydrated() {
	return useSyncExternalStore(emptySubscribe, clientSnapshot, serverSnapshot);
}
