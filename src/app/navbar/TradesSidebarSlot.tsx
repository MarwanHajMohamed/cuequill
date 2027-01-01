"use client";

import React, { createContext, useContext, useState } from "react";

// Bridges the trades page and the desktop nav sidebar. On the trades route the
// Navbar renders a container (the "slot") beneath a lone Dashboard link; the
// trades page portals its filter controls into that slot, so the filters live
// inside the main sidebar instead of a separate panel - while the filter state
// itself stays in the trades page. `setSlot` comes straight from useState, so
// it's referentially stable and safe to pass as a ref callback (React invokes
// it once on mount and once with null on unmount, not on every render).
type TradesSidebarSlotValue = {
  slot: HTMLElement | null;
  setSlot: (el: HTMLElement | null) => void;
};

const TradesSidebarSlotContext = createContext<TradesSidebarSlotValue>({
  slot: null,
  setSlot: () => {},
});

export function TradesSidebarSlotProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <TradesSidebarSlotContext.Provider value={{ slot, setSlot }}>
      {children}
    </TradesSidebarSlotContext.Provider>
  );
}

export const useTradesSidebarSlot = () => useContext(TradesSidebarSlotContext);
