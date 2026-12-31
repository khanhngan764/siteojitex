import { createContext, useContext } from 'react';
import { getLocation } from './router.js';

/**
 * Location snapshot for the page that is currently mounted.
 *
 * The provider lives inside the animated page wrapper, so a page that is
 * fading out keeps its own snapshot (no mid-transition content swaps) while
 * the incoming page receives the fresh location. Query-only navigations on
 * the same page update the value in place.
 */
const RouteLocationContext = createContext(null);

export function RouteLocationProvider({ value, children }) {
  return <RouteLocationContext.Provider value={value}>{children}</RouteLocationContext.Provider>;
}

export function useRouteLocation() {
  return useContext(RouteLocationContext) || getLocation();
}
