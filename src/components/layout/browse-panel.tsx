import { createContext, useContext, type ReactNode } from "react"

const BrowsePanelLiveContext = createContext(true)

export function BrowsePanelLiveProvider({ live, children }: { live: boolean; children: ReactNode }) {
  return <BrowsePanelLiveContext.Provider value={live}>{children}</BrowsePanelLiveContext.Provider>
}

/** False when a Home/Gallery/Shop panel is off-screen inside desktop BrowseSite. */
export function useBrowsePanelLive() {
  return useContext(BrowsePanelLiveContext)
}