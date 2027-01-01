"use client";

import { usePathname, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import Link from "next/link";
import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useTransition,
} from "react";
import { signOut, useSession } from "next-auth/react";
import { useProfile } from "@/hooks/useProfile";
import { useChallenges } from "@/hooks/useChallenges";
import { useScrollLock } from "@/hooks/useScrollLock";
import { clearAccent } from "@/hooks/useAccent";
import { avatarGradient } from "@/lib/avatarColors";
import { avatarFrameRing } from "@/lib/avatarFrames";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useDragControls,
  animate as motionAnimate,
  PanInfo,
} from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";
import TimezoneDisplay from "@/helpers/TimezoneDisplay";
import ProTag from "@/components/ProTag";
import { isMarketOpenAt } from "@/lib/marketHolidays";
import { useSidebar } from "./SidebarContext";
import { useTradesSidebarSlot } from "./TradesSidebarSlot";
import { hapticTap } from "@/lib/haptics";
import QuillAIIcon from "./QuillAIIcon";
import HomeIcon from "./HomeIcon";
import TradesIcon from "./TradesIcon";
import CalendarIcon from "./CalendarIcon";
import StrategiesIcon from "./StrategiesIcon";
import ReportsIcon from "./ReportsIcon";
import BalanceIcon from "./BalanceIcon";
import StocksIcon from "./StocksIcon";
import EarningsIcon from "./EarningsIcon";
import GoalsIcon from "./GoalsIcon";
import ChallengesIcon from "./ChallengesIcon";
import TrophiesIcon from "./TrophiesIcon";

// Small chevron button that collapses / expands the desktop sidebar.
function CollapseToggle({
  collapsed,
  onClick,
}: {
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      title={collapsed ? "Expand" : "Collapse"}
      className="shrink-0 w-7 h-7 inline-flex items-center justify-center rounded-[10px] text-white/45 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
    >
      <i
        className={`fa-solid ${
          collapsed ? "fa-chevron-right" : "fa-chevron-left"
        } text-[11px]`}
      />
    </button>
  );
}

const CuequillLogo = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 44 95"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    aria-label="Cuequill"
  >
    <path
      d="M22.0003 0C22.0003 0 36.9313 26.6865 41.6369 46C42.7189 50.4412 43.993 57.5 43.993 57.5C43.993 57.5 44.128 60.26 43.2078 60.26C41.2439 60.26 22.0003 92 22.0003 92C22.0003 92 4.32709 60.26 0.792856 60.26C-0.127371 60.26 0.00712535 57.5 0.00712535 57.5C0.00712535 57.5 1.28155 50.4412 2.36378 46C7.06999 26.6868 22.0003 0 22.0003 0Z"
      fill="currentColor"
      fillOpacity={0.7}
    />
    <path
      d="M22.2131 0.387227H22.1851L22.0001 92C21.9409 91.8937 4.32261 60.2626 0.793293 60.26C-0.124532 60.2591 0.00623316 57.5114 0.00678282 57.5C0.00678282 57.5 1.28129 50.4412 2.36351 46C7.06109 26.7222 21.9455 0.0976539 22.0001 0C22.0001 0 22.0733 0.133643 22.2131 0.387227ZM22.0636 91.8949C22.0216 91.9641 22.0001 92 22.0001 92L22.0627 91.814C22.063 91.8402 22.0633 91.8672 22.0636 91.8949ZM43.9934 57.5C43.9936 57.5035 44.018 58.0199 43.972 58.6051C43.9271 58.1331 43.8824 57.6542 43.8402 57.2053C43.8462 57.2022 43.8529 57.1994 43.8589 57.1963C43.8829 57.184 43.9059 57.1694 43.9299 57.1568C43.97 57.3753 43.9928 57.4966 43.9934 57.5Z"
      fill="currentColor"
    />
    <circle cx="22.0002" cy="91.5" r="3" fill="currentColor" />
  </svg>
);

// Small accent notification badge (e.g. unclaimed reward count). `corner`
// absolutely pins it to the top-right of a relatively-positioned icon; the
// default flows inline (used at the end of an expanded nav row). Uses literal
// dark ink so it stays readable on the accent fill in both themes.
function NavCountBadge({
  count,
  corner = false,
}: {
  count: number;
  corner?: boolean;
}) {
  if (count <= 0) return null;
  const label = count > 9 ? "9+" : String(count);
  return (
    <span
      aria-label={`${count} unclaimed`}
      className={
        corner
          ? "absolute -top-1.5 -right-1.5 w-[17px] h-[17px] rounded-full bg-teal-500/30 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)] text-[9px] font-bold text-white flex items-center justify-center leading-none tabular-nums ring-2 ring-[var(--background)]"
          : "ml-auto w-[18px] h-[18px] rounded-full bg-teal-500/30 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)] text-[10px] font-bold text-white inline-flex items-center justify-center leading-none tabular-nums"
      }
    >
      {label}
    </span>
  );
}

// Canonical ids of every destination that can live in the mobile bottom tab
// bar, used to validate the stored preference. Keep in sync with TAB_CATALOG.
const BOTTOM_TAB_IDS = [
  "home",
  "trades",
  "calendar",
  "chat",
  "affirmations",
  "goals",
  "challenges",
  "trophies",
  "leaderboard",
  "strategies",
  "stocks",
  "earnings",
  "rules",
  "reports",
  "balance",
  "pricing",
  "settings",
];
// Custom SVG glyphs keyed by nav slug. Each takes the sizing classes and the
// active flag (so it can animate on the active state); everything else falls
// back to its Font Awesome icon.
// Custom SVG glyphs keyed by the base of a nav slug (first path segment; "/"
// -> "home"). Each takes the sizing classes and the active flag; everything
// else falls back to its Font Awesome icon.
const CUSTOM_NAV_ICONS: Record<
  string,
  React.ComponentType<{ className?: string; active?: boolean }>
> = {
  home: HomeIcon,
  trades: TradesIcon,
  calendar: CalendarIcon,
  strategies: StrategiesIcon,
  reports: ReportsIcon,
  balance: BalanceIcon,
  stocks: StocksIcon,
  earnings: EarningsIcon,
  chat: QuillAIIcon,
  goals: GoalsIcon,
  challenges: ChallengesIcon,
  trophies: TrophiesIcon,
};

// Renders a nav item's glyph: a custom SVG for slugs in CUSTOM_NAV_ICONS,
// otherwise the item's Font Awesome icon. `rest` carries the sizing/colour
// classes (the FA icon class is applied only to the <i> so it can't leak a
// phantom glyph onto the SVG span).
function NavIcon({
  slug,
  iconClass,
  rest,
  active = false,
}: {
  slug: string;
  iconClass: string;
  rest: string;
  active?: boolean;
}) {
  const base = slug.split("/")[0] || "home";
  const Custom = CUSTOM_NAV_ICONS[base];
  if (Custom) return <Custom className={rest} active={active} />;
  return <i className={`${iconClass} ${rest}`} />;
}

const DEFAULT_BOTTOM_IDS = ["home", "trades", "calendar", "chat"];
const BOTTOM_TABS_KEY = "cuequill:bottom-tab-ids";
const MIN_TABS = 2;
const MAX_TABS = 5;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  // Optimistic path: updates immediately on click so the active-route
  // pill slides before the next page actually mounts.
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  // isNavPending drives the thin top progress bar while React is busy
  // rendering the next route.
  const [isNavPending, startTransition] = useTransition();
  const activePath = pendingPath ?? pathname;
  const { collapsed, toggle } = useSidebar();
  const { setSlot } = useTradesSidebarSlot();
  // Only the trades *list* (/trades/<userId>) gets the reduced sidebar - the
  // single-trade detail page (/trades/<userId>/<tradeId>) has no filters, so
  // it keeps the full nav. On that route the sidebar is forced expanded (it
  // holds the filters), so `showCollapsed` is the real collapsed state for
  // every part of the layout that would otherwise shrink.
  const isTradesRoute = (() => {
    const seg = pathname.split("/").filter(Boolean);
    return seg[0] === "trades" && seg.length === 2;
  })();
  const showCollapsed = collapsed && !isTradesRoute;
  // Mirror the forced-expanded state onto <html> so ContentShell offsets the
  // page by the full rail width even if the saved preference is collapsed
  // (the offset is CSS-driven off this class; see globals.css).
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("trades-sidebar", isTradesRoute);
    return () => root.classList.remove("trades-sidebar");
  }, [isTradesRoute]);
  // Instant hover tooltip for collapsed-sidebar nav items. Positioned with
  // `position: fixed` (portalled to <body>) so it can sit to the RIGHT of the
  // sidebar without being clipped by the nav's scroll/overflow container.
  const [navTip, setNavTip] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userFullName = session?.user
    ? `${session.user.firstname ?? ""} ${session.user.surname ?? ""}`.trim()
    : "";
  const userInitial =
    userFullName[0]?.toUpperCase() ??
    session?.user?.email?.[0]?.toUpperCase() ??
    "U";
  const { data: profile } = useProfile();
  const avatarGrad = avatarGradient(profile?.avatarColor);
  const avatarRing = avatarFrameRing(profile?.avatarFrame);
  // Unclaimed challenge rewards - surfaced as a badge on the Challenges nav
  // item (and, on mobile where Challenges lives inside "More", on the More
  // tab too) so it's visible from anywhere in the app.
  const { data: challengeData } = useChallenges();
  const unclaimedRewards = challengeData?.claimable ?? 0;

  const dropdownRef = useRef<HTMLDivElement>(null);
  // Persistent pill: one element whose position/width is animated via
  // refs rather than framer's layoutId. layoutId measures via
  // getBoundingClientRect across renders, which misreads the
  // "from" position when the document scroll resets to top during a
  // route change inside a fixed parent - making the pill fly up from
  // below the viewport. Direct measurement avoids that entirely.
  // The pill spans the whole desktop bar so it can slide between the
  // brand on the left and the nav items in the middle.
  const desktopBarRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  // Bottom tab bar - its own pill so the sliding indicator can move
  // between tabs independent of the desktop bar.
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const bottomTabRefs = useRef<Record<string, HTMLElement | null>>({});
  const [bottomPill, setBottomPill] = useState<{ x: number; w: number } | null>(
    null,
  );
  const [bottomPillReady, setBottomPillReady] = useState(false);
  // Flips true after the first commit. The bar DOM only exists once
  // currentTime is set (the component returns null before that), so the
  // measurement effects below key off `mounted` to re-run against the
  // real DOM - otherwise the active pill never measures on a fresh load
  // (activeKey doesn't change, so the effect wouldn't re-fire) and stays
  // invisible until you navigate elsewhere.
  const [mounted, setMounted] = useState(false);
  // Positions of every bottom tab - used to power the drag-snap
  // behaviour. Keyed by tab slug; "__more__" for the More button.
  const [tabPositions, setTabPositions] = useState<
    Record<string, { x: number; w: number }>
  >({});
  // Motion values so the pill follows the finger during a drag and we
  // can read the live position in onDragEnd to snap to the nearest tab.
  const pillX = useMotionValue(0);
  const pillWidth = useMotionValue(0);
  const PILL_SPRING = { type: "spring" as const, stiffness: 380, damping: 32 };

  const [open, setOpen] = useState(false);
  // Mobile "More" bottom sheet replaces the old slide-in side drawer.
  const [openMore, setOpenMore] = useState(false);
  // Drag-to-dismiss for the More sheet - only the handle/header starts a
  // drag (via dragControls) so the scrollable body still scrolls freely.
  const moreDragControls = useDragControls();
  const [simulated, setSimulated] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("simulated") === "true";
    }
    return false;
  });

  useEffect(() => {
    const stored = localStorage.getItem("simulated");
    if (stored !== null) {
      setSimulated(stored === "true");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("simulated", String(simulated));
  }, [simulated]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ---- Customizable bottom tab bar ----
  // Which destinations the user has pinned to the bottom bar (ids, canonical
  // order applied at render). Persisted per-device in localStorage; editable
  // via a long-press on the bar.
  const [bottomTabIds, setBottomTabIds] =
    useState<string[]>(DEFAULT_BOTTOM_IDS);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draftIds, setDraftIds] = useState<string[]>(DEFAULT_BOTTOM_IDS);
  // True while the bar is being pressed, so it can grow slightly to show the
  // long-press is registering.
  const [pressing, setPressing] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFired = useRef(false);
  const pressStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOTTOM_TABS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      const known = new Set(BOTTOM_TAB_IDS);
      const cleaned = Array.from(
        new Set(parsed.filter((x) => typeof x === "string" && known.has(x))),
      );
      if (cleaned.length >= MIN_TABS) {
        setBottomTabIds(cleaned.slice(0, MAX_TABS));
      }
    } catch {
      /* ignore malformed pref */
    }
  }, []);

  const persistBottomTabIds = (ids: string[]) => {
    setBottomTabIds(ids);
    try {
      localStorage.setItem(BOTTOM_TABS_KEY, JSON.stringify(ids));
    } catch {
      /* quota / availability - non-fatal */
    }
  };

  // Long-press on the bar opens the editor. Track the pointer so a scroll /
  // drag cancels it, and suppress the click that would otherwise navigate.
  const beginLongPress = (e: React.PointerEvent) => {
    pressStart.current = { x: e.clientX, y: e.clientY };
    longPressFired.current = false;
    setPressing(true);
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      longPressFired.current = true;
      hapticTap("medium");
      setDraftIds(bottomTabIds);
      setEditorOpen(true);
      setPressing(false);
    }, 480);
  };
  const moveLongPress = (e: React.PointerEvent) => {
    if (!pressStart.current) return;
    if (
      Math.abs(e.clientX - pressStart.current.x) > 10 ||
      Math.abs(e.clientY - pressStart.current.y) > 10
    ) {
      endLongPress();
    }
  };
  const endLongPress = () => {
    setPressing(false);
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const toggleDraft = (id: string) => {
    setDraftIds((prev) => {
      if (prev.includes(id)) {
        return prev.length <= MIN_TABS ? prev : prev.filter((x) => x !== id);
      }
      return prev.length >= MAX_TABS ? prev : [...prev, id];
    });
  };
  const applyDraft = () => {
    persistBottomTabIds(draftIds);
    setEditorOpen(false);
  };

  // Clear a pending long-press timer if the component unmounts mid-press.
  useEffect(() => {
    return () => {
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };
  }, []);

  /* ---------------- HELPERS ---------------- */

  // Build the href Next.js will navigate to. "/" is dashboard; bare
  // slugs get a leading slash.
  const hrefFor = (slug: string) => (slug === "/" ? "/dashboard" : `/${slug}`);

  const navigate = (slug: string) => {
    const href = hrefFor(slug);
    // A light tap on navigation gives the native shell a real app feel
    // (no-op on web).
    hapticTap("light");
    // Pressing Quill AI always opens a fresh chat. When already on /chat,
    // router.push to the same path is a no-op and wouldn't remount the
    // page, so signal it to reset instead.
    if (href === "/chat" && pathname === "/chat") {
      window.dispatchEvent(new Event("cuequill:new-chat"));
      return;
    }
    // Update the optimistic active path synchronously so the pill
    // animates the moment the click registers.
    setPendingPath(href);
    startTransition(() => {
      router.push(href);
    });
  };

  // Clear the optimistic path once the real pathname catches up.
  useEffect(() => {
    if (pendingPath && pathname === pendingPath) setPendingPath(null);
  }, [pathname, pendingPath]);

  const handleRoute = (slug: string) => navigate(slug);

  const handleNavClick = (slug: string) => {
    navigate(slug);
    setOpenMore(false);
  };

  // Active-route detection. Slugs may include a userId segment (e.g.
  // `trades/abc123`); compare against the first path segment.
  const isActive = (slug: string) => {
    const base = slug.split("/")[0];
    if (!base) return activePath === "/" || activePath === "/dashboard";
    return activePath === `/${base}` || activePath.startsWith(`/${base}/`);
  };

  /* ---------------- DATA ---------------- */

  // Simulated (paper) trading is a sandbox for practising trades - the
  // progression, competitive and reporting surfaces don't apply to it, so
  // hide them while simulated mode is on.
  const SIM_HIDDEN_SLUGS = new Set([
    "goals",
    "challenges",
    "trophies",
    "leaderboard",
    "reports",
  ]);

  // Full catalog of mobile destinations in canonical order. The bottom tab bar
  // shows a user-chosen subset (bottomTabIds, editable via long-press on the
  // bar); everything else falls into the "More" sheet.
  const TAB_CATALOG: {
    id: string;
    icon: string;
    label: string;
    slug: string;
  }[] = [
    { id: "home", icon: "fa-solid fa-house", label: "Home", slug: "/" },
    {
      id: "trades",
      icon: "fa-solid fa-chart-column",
      label: "Trades",
      slug: `trades/${userId}`,
    },
    {
      id: "calendar",
      icon: "fa-solid fa-calendar-days",
      label: "Calendar",
      slug: "calendar",
    },
    {
      id: "chat",
      icon: "fa-solid fa-wand-magic-sparkles",
      label: "Quill AI",
      slug: "chat",
    },
    {
      id: "affirmations",
      icon: "fa-regular fa-circle-check",
      label: "Affirmations",
      slug: "affirmations",
    },
    {
      id: "goals",
      icon: "fa-solid fa-bullseye",
      label: "Goals",
      slug: "goals",
    },
    {
      id: "challenges",
      icon: "fa-solid fa-trophy",
      label: "Challenges",
      slug: "challenges",
    },
    {
      id: "trophies",
      icon: "fa-solid fa-award",
      label: "Trophies",
      slug: "trophies",
    },
    {
      id: "leaderboard",
      icon: "fa-solid fa-ranking-star",
      label: "Leaderboard",
      slug: "leaderboard",
    },
    {
      id: "strategies",
      icon: "fa-solid fa-bezier-curve",
      label: "Strategies",
      slug: "strategies",
    },
    {
      id: "stocks",
      icon: "fa-solid fa-coins",
      label: "Stocks & ETFs",
      slug: "stocks",
    },
    {
      id: "earnings",
      icon: "fa-regular fa-calendar-days",
      label: "Earnings",
      slug: "earnings",
    },
    {
      id: "rules",
      icon: "fa-solid fa-list-check",
      label: "Rules",
      slug: "rules",
    },
    {
      id: "reports",
      icon: "fa-solid fa-file-arrow-down",
      label: "Reports",
      slug: "reports",
    },
    {
      id: "balance",
      icon: "fa-solid fa-wallet",
      label: "Balance",
      slug: "balance",
    },
    {
      id: "pricing",
      icon: "fa-solid fa-tag",
      label: "Plans & pricing",
      slug: "pricing",
    },
    {
      id: "settings",
      icon: "fa-solid fa-gear",
      label: "Settings",
      slug: "settings",
    },
  ];

  const pinnedSet = new Set(bottomTabIds);
  // Pinned key drives the pill re-measure when the selection changes.
  const pinnedKey = bottomTabIds.join(",");

  // Tabs shown in the bottom bar, in canonical order. In simulated mode the
  // hidden surfaces drop out even if pinned.
  const bottomTabs = TAB_CATALOG.filter(
    (t) => pinnedSet.has(t.id) && !(simulated && SIM_HIDDEN_SLUGS.has(t.id)),
  );

  // Everything not pinned to the bottom bar lives in "More".
  const moreItemsAll = TAB_CATALOG.filter((t) => !pinnedSet.has(t.id));

  // Desktop sidebar: a flat list of links, split into visual sections by
  // an unlabeled divider line. Each former group member is now its own
  // top-level nav item.
  type NavLink = { icon: string; label: string; slug: string };
  const navSectionsAll: NavLink[][] = [
    [
      { icon: "fa-solid fa-house", label: "Dashboard", slug: "/" },
      {
        icon: "fa-solid fa-wand-magic-sparkles",
        label: "Quill AI",
        slug: "chat",
      },
    ],
    [
      {
        icon: "fa-solid fa-chart-column",
        label: "Trades",
        slug: `trades/${userId}`,
      },
      {
        icon: "fa-solid fa-calendar-days",
        label: "Calendar",
        slug: "calendar",
      },
      {
        icon: "fa-solid fa-file-arrow-down",
        label: "Reports",
        slug: "reports",
      },
      {
        icon: "fa-solid fa-wallet",
        label: "Balance",
        slug: "balance",
      },
    ],
    [
      {
        icon: "fa-solid fa-bezier-curve",
        label: "Strategies",
        slug: "strategies",
      },
      { icon: "fa-solid fa-coins", label: "Stocks & ETFs", slug: "stocks" },
      { icon: "fa-solid fa-bullhorn", label: "Earnings", slug: "earnings" },
    ],
    [
      { icon: "fa-solid fa-bullseye", label: "Goals", slug: "goals" },
      { icon: "fa-solid fa-trophy", label: "Challenges", slug: "challenges" },
      { icon: "fa-solid fa-award", label: "Trophies", slug: "trophies" },
      {
        icon: "fa-solid fa-ranking-star",
        label: "Leaderboard",
        slug: "leaderboard",
      },
      { icon: "fa-solid fa-list-check", label: "Rules", slug: "rules" },
      {
        icon: "fa-regular fa-circle-check",
        label: "Affirmations",
        slug: "affirmations",
      },
    ],
  ];

  // SIM_HIDDEN_SLUGS is defined above (next to TAB_CATALOG).
  const moreItems = simulated
    ? moreItemsAll.filter((m) => !SIM_HIDDEN_SLUGS.has(m.slug))
    : moreItemsAll;
  const navSections = simulated
    ? navSectionsAll
        .map((s) => s.filter((i) => !SIM_HIDDEN_SLUGS.has(i.slug)))
        .filter((s) => s.length > 0)
    : navSectionsAll;

  /* ---------------- EFFECTS ---------------- */

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      const clickedOutsideUser =
        dropdownRef.current && !dropdownRef.current.contains(target);

      if (clickedOutsideUser) setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock background scroll while the mobile "More" sheet is open. Uses the
  // shared ref-counted lock (handles <html>/iOS and won't clobber other
  // modals' locks) instead of poking body.style directly.
  useScrollLock(openMore);
  useScrollLock(editorOpen);

  // Which key in itemRefs is currently active? Computed from activePath
  // so the measurement effect re-runs as soon as a click optimistically
  // updates pendingPath.

  // Which mobile bottom tab is currently active. The More tab claims
  // the indicator both when the sheet is open and when you're on any
  // route that lives inside the sheet (Affirmations/Strategies/etc.).
  const activeBottomKey = (() => {
    if (openMore) return "__more__";
    const hit = bottomTabs.find((t) => isActive(t.slug));
    if (hit) return hit.slug;
    if (moreItems.some((m) => isActive(m.slug))) return "__more__";
    return null;
  })();

  useLayoutEffect(() => {
    const measure = () => {
      if (!bottomBarRef.current) return;
      const parent = bottomBarRef.current.getBoundingClientRect();
      // Capture every tab's position - we need all of them to compute
      // drag constraints and snap targets in onDragEnd.
      const next: Record<string, { x: number; w: number }> = {};
      Object.entries(bottomTabRefs.current).forEach(([key, el]) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0) return;
        next[key] = { x: r.left - parent.left, w: r.width };
      });
      if (Object.keys(next).length > 0) setTabPositions(next);

      if (!activeBottomKey) return;
      const active = next[activeBottomKey];
      if (!active) return;
      setBottomPill(active);
      setBottomPillReady(true);
    };
    measure();
    // Defer one more measurement to the next frame in case layout
    // shifts after first paint (font load, hydration). Without this,
    // a freshly-loaded page can show the pill at width 0 or not at
    // all until the user interacts.
    const raf = requestAnimationFrame(measure);
    // Re-measure once webfonts / Font Awesome finish loading - they
    // change tab widths and would otherwise leave the pill stranded.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => measure()).catch(() => {});
    }
    const ro = new ResizeObserver(measure);
    if (bottomBarRef.current) ro.observe(bottomBarRef.current);
    // Observing each tab catches per-icon width shifts when Font
    // Awesome hydrates.
    Object.values(bottomTabRefs.current).forEach((el) => {
      if (el) ro.observe(el);
    });
    window.addEventListener("resize", measure);
    // Restoring the tab from bfcache / regaining visibility doesn't
    // re-mount the component, so re-measure explicitly to recover a
    // pill that was measured at the wrong size (or not at all).
    window.addEventListener("pageshow", measure);
    document.addEventListener("visibilitychange", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      document.removeEventListener("visibilitychange", measure);
    };
  }, [activeBottomKey, mounted, pinnedKey, simulated]);

  // Mirror bottomPill state into motion values so the pill animates
  // smoothly on tab change but is still draggable via direct
  // motion-value updates.
  useEffect(() => {
    if (!bottomPill) return;
    if (!bottomPillReady) {
      pillX.set(bottomPill.x);
      pillWidth.set(bottomPill.w);
      return;
    }
    const a = motionAnimate(pillX, bottomPill.x, PILL_SPRING);
    const b = motionAnimate(pillWidth, bottomPill.w, PILL_SPRING);
    return () => {
      a.stop();
      b.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bottomPill]);

  // Drag-end: snap the pill to the closest tab and navigate there if
  // it's different from the current one. Same tab → snap back.
  const handlePillDragEnd = (_: unknown, info: PanInfo) => {
    void info;
    const allKeys = [...bottomTabs.map((t) => t.slug), "__more__"];
    const currentX = pillX.get();
    const currentW = pillWidth.get();
    const center = currentX + currentW / 2;
    let closest: string | null = null;
    let bestDist = Infinity;
    allKeys.forEach((key) => {
      const pos = tabPositions[key];
      if (!pos) return;
      const tabCenter = pos.x + pos.w / 2;
      const d = Math.abs(tabCenter - center);
      if (d < bestDist) {
        bestDist = d;
        closest = key;
      }
    });
    const target: string | null = closest;
    if (!target) return;
    if (target === "__more__") {
      const pos = tabPositions["__more__"];
      if (pos) {
        motionAnimate(pillX, pos.x, PILL_SPRING);
        motionAnimate(pillWidth, pos.w, PILL_SPRING);
      }
      setOpenMore(true);
      return;
    }
    if (target !== activeBottomKey) {
      // navigate() will update activeBottomKey → useLayoutEffect →
      // bottomPill change → useEffect above animates the motion values
      // to the new tab.
      navigate(target);
      return;
    }
    // Same tab - snap pill back to its anchor.
    if (bottomPill) {
      motionAnimate(pillX, bottomPill.x, PILL_SPRING);
      motionAnimate(pillWidth, bottomPill.w, PILL_SPRING);
    }
  };

  /* ---------------- TIME ---------------- */

  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const newTime = new Date(
        new Date().toLocaleString("en-US", {
          timeZone: "America/New_York",
        }),
      );
      setCurrentTime(newTime);
    };

    updateTime();

    const timeout = setTimeout(() => {
      updateTime();
      const interval = setInterval(updateTime, 60000);
      return () => clearInterval(interval);
    }, 60000);

    return () => clearTimeout(timeout);
  }, []);

  if (!currentTime) return null;

  // Holiday-aware NYSE session check - returns false on full-day
  // closures (Juneteenth, etc.) and after the 1pm ET early close.
  const marketOpen = isMarketOpenAt(currentTime);

  /* ---------------- UI ---------------- */

  return (
    <>
      {/* Glossy scroll-blend behind the top nav. Page content blurs and
          fades up into the background colour through a progressive-blur
          scrim (mask fades the blur out toward the bottom edge), so the
          floating bar reads as one seamless surface with the page. Sits
          below the bar (z-40) and ignores pointer events. */}
      <div
        aria-hidden
        className="md:hidden fixed top-0 inset-x-0 z-40 pointer-events-none"
        style={{
          height: "calc(env(safe-area-inset-top) + 96px)",
          background:
            "linear-gradient(to bottom, rgb(var(--bg-rgb)) 0%, rgb(var(--bg-rgb) / 0.55) 42%, rgb(var(--bg-rgb) / 0) 100%)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 52%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 52%, transparent 100%)",
        }}
      />

      {/* TIME - small date + clock, top-centre (desktop only; the left
          sidebar leaves the top of the screen free). */}
      <div className="hidden md:flex fixed left-1/2 top-1.5 -translate-x-1/2 z-50 text-[10px] text-white/45 tracking-wide pointer-events-none">
        <TimezoneDisplay showWeekDay showDay showMonth showSeconds={false} />
      </div>

      <div
        className="fixed top-0 left-0 right-0 z-50 flex justify-center"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {simulated && (
          <div className="absolute top-0 w-screen h-screen border-2 border-red-500 pointer-events-none" />
        )}

        {/* -------- MOBILE NAV -------- */}

        {/* MOBILE TOP - no chrome. Just the brand mark on the left and
            the market-status pill on the right, floating over the page. */}
        <div className="md:hidden flex justify-between items-center w-full px-4 mt-3 pointer-events-none">
          <Link
            href="/dashboard"
            prefetch
            onClick={(e) => {
              e.preventDefault();
              navigate("dashboard");
            }}
            className="pointer-events-auto flex items-center gap-2"
          >
            <CuequillLogo className="h-6 w-auto" />
            <span className="text-[14px] font-semibold tracking-tight">
              Cuequill
            </span>
          </Link>

          <div className="pointer-events-auto flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                marketOpen
                  ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20"
              }`}
            >
              <span className="relative flex w-1.5 h-1.5">
                {marketOpen && (
                  <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75" />
                )}
                <span
                  className={`relative inline-flex w-1.5 h-1.5 rounded-full ${
                    marketOpen ? "bg-green-400" : "bg-red-400"
                  }`}
                />
              </span>
              <span>{marketOpen ? "Open" : "Closed"}</span>
            </div>
            {/* Account avatar - taps through to settings on mobile. */}
            <Link
              href="/settings"
              prefetch
              onClick={(e) => {
                e.preventDefault();
                navigate("settings");
              }}
              aria-label="Account"
              className={`w-8 h-8 shrink-0 rounded-full bg-gradient-to-br ${avatarGrad} ${avatarRing} border border-white/15 flex items-center justify-center text-[12px] font-semibold text-white`}
            >
              {userInitial}
            </Link>
          </div>
        </div>

        {/* Top navigation progress bar - appears the instant a tab is
            tapped and stays until the next route renders, so the user
            gets immediate feedback even before the destination page
            paints. */}
        <AnimatePresence>
          {isNavPending && (
            <motion.div
              key="nav-progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-0 h-[2px] overflow-hidden pointer-events-none"
              style={{ marginTop: "env(safe-area-inset-top)" }}
            >
              <motion.div
                className="h-full w-1/3 rounded-full bg-gradient-to-r from-teal-400/0 via-teal-400 to-emerald-400/0"
                initial={{ x: "-100%" }}
                animate={{ x: "300%" }}
                transition={{
                  duration: 0.9,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* -------- DESKTOP NAV -------- */}
        <div
          ref={desktopBarRef}
          className={`hidden md:flex flex-col fixed left-4 top-4 bottom-4 z-50 py-4 bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 shadow-[0_2px_24px_var(--shadow-soft)] transition-[width,padding] duration-[460ms] ease-[cubic-bezier(0.34,1.4,0.6,1)] ${
            showCollapsed ? "w-[60px] px-2" : "w-[228px] px-3"
          }`}
        >
          {/* Active state is a per-item highlight in the vertical sidebar
              (no sliding pill). */}

          {/* BRAND + market status + collapse toggle */}
          <div
            className={`flex gap-2 ${
              showCollapsed
                ? "flex-col items-center"
                : "items-center justify-between pl-1"
            }`}
          >
            <Link
              ref={(el) => {
                itemRefs.current["__brand__"] = el;
              }}
              href="/dashboard"
              prefetch
              onClick={(e) => {
                e.preventDefault();
                navigate("dashboard");
              }}
              className="cursor-pointer inline-flex items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-white/5 transition"
              aria-label="Cuequill - dashboard"
            >
              <CuequillLogo className="h-7 w-auto" />
              {!showCollapsed && (
                <span className="text-[15px] font-semibold tracking-tight">
                  Cuequill
                </span>
              )}
            </Link>

            {showCollapsed ? (
              <CollapseToggle collapsed={showCollapsed} onClick={toggle} />
            ) : (
              <div className="flex items-center gap-1.5">
                {/* Market status - compact */}
                <div
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                    marketOpen
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : "bg-red-500/10 text-red-400 border-red-500/20"
                  }`}
                  title={marketOpen ? "US market open" : "US market closed"}
                >
                  <span
                    className={`w-1 h-1 rounded-full ${
                      marketOpen ? "bg-green-400 animate-pulse" : "bg-red-400"
                    }`}
                  />
                  <span>{marketOpen ? "Open" : "Closed"}</span>
                </div>
                {!isTradesRoute && (
                  <CollapseToggle collapsed={showCollapsed} onClick={toggle} />
                )}
              </div>
            )}
          </div>

          {/* NAV - a flat list of links, sections split by a plain divider.
              Switching between the full nav and the reduced trades nav
              crossfades: the outgoing items slide out to the left, then the
              incoming ones slide in from the right (AnimatePresence "wait"). */}
          <nav className="chat-scroll relative flex text-[13.5px] font-medium mt-4 flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-0.5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={isTradesRoute ? "trades-nav" : "full-nav"}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex w-full flex-col items-stretch gap-0.5"
              >
                {isTradesRoute ? (
                  /* Trades list: just a Dashboard link + divider, then the
                     slot the trades page portals its filters into. */
                  <>
                    <Link
                      href={hrefFor("/")}
                      prefetch
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/");
                      }}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                        isActive("/")
                          ? "bg-white/[0.08] text-white"
                          : "text-white/60 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="relative flex items-center justify-center">
                        <NavIcon
                          slug="/"
                          iconClass="fa-solid fa-house"
                          rest="w-4 text-center text-[13px]"
                          active={isActive("/")}
                        />
                      </span>
                      <span>Dashboard</span>
                    </Link>
                    <div
                      aria-hidden
                      className="mx-3 my-2 border-t border-white/10"
                    />
                    <div ref={setSlot} className="px-1 pr-0.5" />
                  </>
                ) : (
                  navSections.map((section, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <div
                          aria-hidden
                          className="mx-3 my-1.5 border-t border-white/10"
                        />
                      )}
                      {section.map((item) => {
                        const active = isActive(item.slug);
                        const badge =
                          item.slug === "challenges" ? unclaimedRewards : 0;
                        return (
                          <Link
                            key={item.slug}
                            href={hrefFor(item.slug)}
                            prefetch
                            onClick={(e) => {
                              e.preventDefault();
                              setNavTip(null);
                              navigate(item.slug);
                            }}
                            onMouseEnter={(e) => {
                              if (!collapsed) return;
                              const r = e.currentTarget.getBoundingClientRect();
                              setNavTip({
                                label: item.label,
                                x: r.right + 10,
                                y: r.top + r.height / 2,
                              });
                            }}
                            onMouseLeave={() => setNavTip(null)}
                            className={`flex items-center rounded-xl cursor-pointer transition-colors ${
                              collapsed
                                ? "justify-center px-0 py-2.5"
                                : "gap-3 px-3 py-2"
                            } ${
                              active
                                ? "bg-white/[0.08] text-white"
                                : "text-white/60 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <span className="relative flex items-center justify-center">
                              <NavIcon
                                slug={item.slug}
                                iconClass={item.icon}
                                rest="w-4 text-center text-[13px]"
                                active={active}
                              />
                              {collapsed && (
                                <NavCountBadge count={badge} corner />
                              )}
                            </span>
                            {!collapsed && <span>{item.label}</span>}
                            {!collapsed && <NavCountBadge count={badge} />}
                          </Link>
                        );
                      })}
                    </React.Fragment>
                  ))
                )}
              </motion.div>
            </AnimatePresence>
          </nav>

          {/* Instant tooltip for collapsed nav items, to the right of the
              sidebar. Portalled to <body> + position:fixed so it escapes the
              nav's overflow clip and any blurred/transformed ancestor. */}
          {collapsed &&
            navTip &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                style={{
                  position: "fixed",
                  left: navTip.x,
                  top: navTip.y,
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                  zIndex: 9999,
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] border border-white/10 text-white/90 text-[12.5px] font-medium whitespace-nowrap shadow-[0_8px_30px_var(--shadow)]"
              >
                {navTip.label}
              </div>,
              document.body,
            )}

          {/* FOOTER - user */}
          <div className="mt-auto pt-3 border-t border-white/10 flex flex-col items-stretch gap-2">
            {/* User row */}
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setOpen((o) => !o)}
                className={`w-full flex items-center rounded-[10px] hover:bg-white/[0.06] transition cursor-pointer ${
                  showCollapsed
                    ? "justify-center px-0 py-2"
                    : "gap-2.5 px-2 py-2"
                }`}
                aria-label="account menu"
                title={showCollapsed ? userFullName || "Account" : undefined}
              >
                <div
                  className={`w-8 h-8 shrink-0 rounded-full bg-gradient-to-br ${avatarGrad} ${avatarRing} border border-white/15 flex items-center justify-center text-[12.5px] font-semibold text-white`}
                >
                  {userInitial}
                </div>
                {!showCollapsed && (
                  <>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="text-[12.5px] font-medium truncate leading-tight">
                        {userFullName || "Account"}
                      </div>
                      {profile?.equippedTitle ? (
                        <div className="text-[10.5px] text-teal-300/80 truncate leading-tight">
                          {profile.equippedTitle}
                        </div>
                      ) : (
                        session?.user?.email && (
                          <div className="text-[10.5px] text-white/45 truncate leading-tight">
                            {session.user.email}
                          </div>
                        )
                      )}
                    </div>
                    <i className="fa-solid fa-ellipsis-vertical text-[11px] text-white/40" />
                  </>
                )}
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 bottom-[calc(100%+10px)] flex flex-col bg-[var(--surface-2)]/95 backdrop-blur-md rounded-2xl border border-white/10 shadow-[0_24px_60px_var(--shadow)] min-w-[260px] z-50 overflow-hidden"
                  >
                    {/* Identity header */}
                    {session?.user && (
                      <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGrad} ${avatarRing} border border-white/15 flex items-center justify-center text-[14px] font-semibold shrink-0`}
                        >
                          {userInitial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            {userFullName && (
                              <div className="text-[13.5px] font-medium truncate leading-tight">
                                {userFullName}
                              </div>
                            )}
                            {session.user.isPro && (
                              <ProTag className="shrink-0" />
                            )}
                          </div>
                          {profile?.equippedTitle && (
                            <div className="text-[10.5px] text-teal-300/80 truncate leading-tight mt-0.5 inline-flex items-center gap-1">
                              <i className="fa-solid fa-tag text-[8px]" />
                              {profile.equippedTitle}
                            </div>
                          )}
                          {session.user.email && (
                            <div className="text-[11px] text-white/50 truncate leading-tight mt-0.5">
                              {session.user.email}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Account section - navigation links */}
                    <div className="px-2 pt-2 pb-1">
                      <button
                        className="group w-full flex items-center gap-3 px-2.5 py-2 text-left text-[13px] rounded-[10px] cursor-pointer text-white/85 hover:bg-white/[0.06] hover:text-white transition"
                        onClick={() => {
                          handleRoute("settings");
                          setOpen(false);
                        }}
                      >
                        <i className="fa-solid fa-gear w-4 text-center text-white/55 group-hover:text-white transition" />
                        <span className="flex-1">Settings</span>
                        <i className="fa-solid fa-chevron-right text-[9px] text-white/30 group-hover:text-white/55 transition" />
                      </button>
                      <button
                        className="group w-full flex items-center gap-3 px-2.5 py-2 text-left text-[13px] rounded-[10px] cursor-pointer text-white/85 hover:bg-white/[0.06] hover:text-white transition"
                        onClick={() => {
                          handleRoute("pricing");
                          setOpen(false);
                        }}
                      >
                        <i className="fa-solid fa-tag w-4 text-center text-white/55 group-hover:text-white transition" />
                        <span className="flex-1">Plans &amp; pricing</span>
                        <i className="fa-solid fa-chevron-right text-[9px] text-white/30 group-hover:text-white/55 transition" />
                      </button>
                    </div>

                    {/* Preferences section - inline controls */}
                    <div className="px-2 pt-2 pb-1 border-t border-white/[0.06]">
                      <div className="flex items-center gap-3 px-2.5 py-1.5 rounded-lg">
                        <i className="fa-solid fa-circle-half-stroke w-4 text-center text-white/55" />
                        <span className="flex-1 text-[13px] text-white/85">
                          Appearance
                        </span>
                        <ThemeToggle />
                      </div>
                      <label className="flex items-center gap-3 px-2.5 py-1.5 rounded-lg cursor-pointer hover:bg-white/[0.04] transition">
                        <i className="fa-solid fa-flask w-4 text-center text-white/55" />
                        <span className="flex-1 text-[13px] text-white/85">
                          Simulated trading
                        </span>
                        <input
                          type="checkbox"
                          checked={simulated}
                          onChange={(e) => {
                            setSimulated(e.target.checked);
                            window.location.reload();
                          }}
                          className="sr-only peer"
                        />
                        <div
                          className="relative w-9 h-5 bg-white/10 rounded-full peer
                            peer-checked:after:translate-x-full
                            after:content-[''] after:absolute after:top-[2px]
                            after:start-[2px] after:bg-white after:rounded-full
                            after:h-4 after:w-4 after:transition-all
                            peer-checked:bg-teal-500 transition-colors"
                        />
                      </label>
                    </div>

                    {/* Sign-out - visually separated, slightly louder hover */}
                    <div className="p-2 border-t border-white/[0.06]">
                      <button
                        className="group w-full flex items-center gap-3 px-2.5 py-2 text-left text-[13px] rounded-[10px] cursor-pointer text-white/75 hover:bg-red-500/[0.08] hover:text-red-200 transition"
                        onClick={() => {
                          clearAccent();
                          signOut({ callbackUrl: "/" });
                        }}
                      >
                        <i className="fa-solid fa-right-from-bracket w-4 text-center text-white/55 group-hover:text-red-300 transition" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM-ANCHORED NAV - kept OUT of the fixed top-0 container
          above. iOS WebKit mishandles position:fixed nested inside
          another position:fixed (the inner one scrolls away with the
          page), so these render at the fragment root as their own
          fixed layers pinned to the viewport bottom. */}
      {/* Glossy scroll-blend behind the mobile tab bar - mirror of the
            top scrim so content melts down into the floating bar. */}
      <div
        aria-hidden
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none"
        style={{
          height: "calc(env(safe-area-inset-bottom) + 100px)",
          background:
            "linear-gradient(to top, rgb(var(--bg-rgb)) 0%, rgb(var(--bg-rgb) / 0.55) 42%, rgb(var(--bg-rgb) / 0) 100%)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          maskImage:
            "linear-gradient(to top, black 0%, black 52%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 0%, black 52%, transparent 100%)",
        }}
      />
      {/* "More" sheet backdrop */}
      <div
        onClick={() => setOpenMore(false)}
        className={`md:hidden fixed inset-0 bg-black/70 z-40 transition-opacity duration-300 ${
          openMore
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* MOBILE BOTTOM TAB BAR - floating glass pill with a sliding
            active indicator. */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-center pointer-events-none"
        style={{
          paddingBottom: "max(env(safe-area-inset-bottom) - 10px, 6px)",
        }}
      >
        <motion.div
          ref={bottomBarRef}
          onPointerDown={beginLongPress}
          onPointerMove={moveLongPress}
          onPointerUp={endLongPress}
          onPointerCancel={endLongPress}
          onPointerLeave={endLongPress}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            WebkitTouchCallout: "none",
            userSelect: "none",
            WebkitUserSelect: "none",
            // Kill the grey/blue iOS tap-highlight flash on press-and-hold
            // (inherited by the tab links / More button inside).
            WebkitTapHighlightColor: "transparent",
          }}
          animate={{ scale: pressing ? 1.035 : 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="pointer-events-auto relative flex items-stretch w-[calc(100%-24px)] max-w-[440px] mx-3 mb-1 px-1.5 py-1 bg-white/[0.06] backdrop-blur-xl border border-white/15 rounded-full shadow-[0_8px_32px_var(--shadow)]"
        >
          {/* Single sliding indicator pill - measured from each tab's
                offsetLeft / width relative to the bar. Draggable: hold
                and slide it across to another tab and it snaps + jumps
                you there. */}
          {bottomPill && activeBottomKey && (
            <motion.span
              aria-hidden
              className="absolute top-1 bottom-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 shadow-[0_2px_10px_var(--shadow-soft)] cursor-grab active:cursor-grabbing"
              style={{
                left: 0,
                x: pillX,
                width: pillWidth,
                touchAction: "pan-y",
              }}
              drag="x"
              dragMomentum={false}
              dragElastic={0.06}
              dragConstraints={{
                left:
                  Object.values(tabPositions).reduce(
                    (min, p) => Math.min(min, p.x),
                    Infinity,
                  ) || 0,
                right:
                  Object.values(tabPositions).reduce(
                    (max, p) => Math.max(max, p.x),
                    0,
                  ) || 0,
              }}
              onDragEnd={handlePillDragEnd}
            />
          )}

          {bottomTabs.map((tab) => {
            const active = isActive(tab.slug);
            return (
              <Link
                key={tab.slug}
                ref={(el) => {
                  bottomTabRefs.current[tab.slug] = el;
                }}
                href={hrefFor(tab.slug)}
                prefetch
                onClick={(e) => {
                  e.preventDefault();
                  if (longPressFired.current) {
                    longPressFired.current = false;
                    return;
                  }
                  handleNavClick(tab.slug);
                }}
                aria-label={tab.label}
                className="relative flex flex-col items-center justify-center flex-1 py-3 cursor-pointer"
              >
                <NavIcon
                  slug={tab.slug}
                  iconClass={tab.icon}
                  rest={`relative text-[18px] transition-colors ${
                    active ? "text-teal-300" : "text-white/55"
                  }`}
                  active={active}
                />
              </Link>
            );
          })}

          <button
            type="button"
            ref={(el) => {
              bottomTabRefs.current["__more__"] = el;
            }}
            onClick={() => {
              if (longPressFired.current) {
                longPressFired.current = false;
                return;
              }
              setOpenMore((v) => !v);
            }}
            aria-label="More"
            className="relative flex flex-col items-center justify-center flex-1 py-3 cursor-pointer"
          >
            <span className="relative inline-flex items-center justify-center">
              <i
                className={`relative fa-solid fa-ellipsis text-[18px] transition-colors ${
                  activeBottomKey === "__more__"
                    ? "text-teal-300"
                    : "text-white/55"
                }`}
              />
              <NavCountBadge count={unclaimedRewards} corner />
            </span>
          </button>
        </motion.div>
      </nav>

      {/* MOBILE "More" BOTTOM SHEET */}
      <AnimatePresence>
        {openMore && (
          <motion.div
            key="more-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            drag="y"
            dragListener={false}
            dragControls={moreDragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info: PanInfo) => {
              // Dismiss on a decisive downward swipe.
              if (info.offset.y > 100 || info.velocity.y > 500) {
                setOpenMore(false);
              }
            }}
            className="md:hidden fixed bottom-0 inset-x-0 z-50 max-h-[70vh] flex flex-col overflow-hidden bg-[var(--surface-2)] border-t border-white/10 rounded-t-3xl shadow-[0_-12px_40px_var(--shadow)]"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            {/* Grab handle + header double as the drag grip; the body below
                scrolls independently. */}
            <div
              onPointerDown={(e) => moreDragControls.start(e)}
              style={{ touchAction: "none" }}
              className="shrink-0 cursor-grab active:cursor-grabbing"
            >
              <div className="flex justify-center pt-2">
                <span className="w-10 h-1 rounded-full bg-white/20" />
              </div>

              <div className="px-4 pt-3 pb-3 flex items-center justify-between">
                <span></span>
                <button
                  aria-label="close"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setOpenMore(false)}
                  className="w-8 h-8 rounded-[10px] hover:bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition"
                >
                  <i className="fa-solid fa-xmark text-[13px]" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 min-h-0">
              <div className="px-3 pb-3 grid grid-cols-1 gap-1">
                {moreItems.map((item) => {
                  const active = isActive(item.slug);
                  const badge =
                    item.slug === "challenges" ? unclaimedRewards : 0;
                  return (
                    <Link
                      key={item.slug}
                      href={hrefFor(item.slug)}
                      prefetch
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.slug);
                      }}
                      className={`flex items-center gap-4 px-4 py-3 rounded-xl transition ${
                        active
                          ? "bg-teal-500/10 text-white"
                          : "text-white/80 hover:bg-white/5"
                      }`}
                    >
                      <NavIcon
                        slug={item.slug}
                        iconClass={item.icon}
                        rest={`w-5 text-center text-[15px] ${active ? "text-teal-300" : "text-white/55"}`}
                        active={active}
                      />
                      <span className="text-[14px] font-medium">
                        {item.label}
                      </span>
                      <NavCountBadge count={badge} />
                    </Link>
                  );
                })}
              </div>

              {/* Compact toggles - side by side to save vertical space. */}
              <div className="mx-4 mb-3 grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] text-white/85 font-medium">
                    Appearance
                  </span>
                  <ThemeToggle />
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] text-white/85 font-medium">
                    Simulated
                  </span>
                  <label className="inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={simulated}
                      onChange={(e) => {
                        setSimulated(e.target.checked);
                        window.location.reload();
                      }}
                      className="sr-only peer"
                    />
                    <div
                      className="relative w-10 h-5 bg-white/10 rounded-full peer
                      peer-checked:after:translate-x-full
                      after:content-[''] after:absolute after:top-[2px]
                      after:start-[2px] after:bg-white after:rounded-full
                      after:h-4 after:w-4 after:transition-all
                      peer-checked:bg-teal-500"
                    />
                  </label>
                </div>
              </div>

              <div className="px-3 pb-4">
                <button
                  onClick={() => {
                    clearAccent();
                    signOut({ callbackUrl: "/" });
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-[10px] bg-red-500/10 text-red-300 border border-red-500/25 hover:bg-red-500/20 transition text-[13px] font-medium"
                >
                  <i className="fa-solid fa-right-from-bracket text-[12px]" />
                  logout
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE TAB-BAR EDITOR - opened by long-pressing the bottom bar. */}
      <AnimatePresence>
        {editorOpen && (
          <>
            <motion.div
              key="tabedit-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditorOpen(false)}
              className="md:hidden fixed inset-0 bg-black/70 z-50"
            />
            <motion.div
              key="tabedit-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="md:hidden fixed bottom-0 inset-x-0 z-50 max-h-[78vh] flex flex-col overflow-hidden bg-[var(--surface-2)] border-t border-white/10 rounded-t-3xl shadow-[0_-12px_40px_var(--shadow)]"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="shrink-0">
                <div className="flex justify-center pt-2">
                  <span className="w-10 h-1 rounded-full bg-white/20" />
                </div>
                <div className="px-4 pt-3 pb-1 flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.1em] text-white/40 font-medium">
                    Edit tab bar
                  </span>
                  <button
                    onClick={applyDraft}
                    className="px-3 py-1.5 rounded-[10px] bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition text-[12.5px] font-semibold"
                  >
                    Done
                  </button>
                </div>
                <div className="px-4 pb-3 flex items-center justify-between">
                  <span className="text-[12px] text-white/50 leading-snug">
                    Choose {MIN_TABS}–{MAX_TABS} shortcuts for the bottom bar.
                    The rest stay under More.
                  </span>
                  <span className="shrink-0 ml-3 text-[12px] tabular-nums text-white/40 font-semibold">
                    {draftIds.length}/{MAX_TABS}
                  </span>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 min-h-0 px-3 pb-4 grid grid-cols-1 gap-1">
                {TAB_CATALOG.map((item) => {
                  const selected = draftIds.includes(item.id);
                  const atMax = draftIds.length >= MAX_TABS;
                  const atMin = draftIds.length <= MIN_TABS;
                  const disabled = selected ? atMin : atMax;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleDraft(item.id)}
                      disabled={disabled}
                      className={`flex items-center gap-4 px-4 py-3 rounded-xl transition text-left ${
                        selected
                          ? "bg-teal-500/10 text-white"
                          : "text-white/80 hover:bg-white/5"
                      } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <NavIcon
                        slug={item.slug}
                        iconClass={item.icon}
                        rest={`w-5 text-center text-[15px] ${
                          selected ? "text-teal-300" : "text-white/55"
                        }`}
                      />
                      <span className="flex-1 text-[14px] font-medium">
                        {item.label}
                      </span>
                      <span
                        aria-hidden
                        className={`shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition ${
                          selected
                            ? "bg-teal-500/80 border-teal-400 text-white"
                            : "border-white/25 text-transparent"
                        }`}
                      >
                        <i className="fa-solid fa-check text-[10px]" />
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setDraftIds(DEFAULT_BOTTOM_IDS)}
                  className="mt-1 mx-1 self-start text-[12.5px] text-white/45 hover:text-white/70 transition"
                >
                  Reset to default
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
