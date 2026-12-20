"use client";

import { Fragment, useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from "react";
import { MapContainer, TileLayer, Marker, CircleMarker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import type { DestinationFull } from "@/data/siteData";
import type { TherapeuticSite } from "@/lib/therapeuticSites";
import type { Recommendation } from "@/hooks/useRecommendation";
import { useTranslations } from "@/components/site/LocaleProvider";
import { NEED_TO_TREATMENTS } from "@/hooks/useRecommendation";
import { getSeasonLabel } from "@/lib/season";
import { ROADS } from "@/data/roads";

/** Season dot colours: in its best months, a fair month, not its time. */
const SEASON_DOT = { best: "#91b149", ok: "#f2b33d", off: "#9aa3ab" } as const;

/* ── Map styles — real tile providers, not abstract art ── */
type MapStyle = "calm" | "streets" | "satellite" | "terrain" | "dark";

const TILE_CONFIG: Record<
  MapStyle,
  {
    url: string;
    attribution: string;
    maxZoom: number;
    label: string;
    labelEn: string;
  }
> = {
  // No labels and a sand tint (see .tiles-calm in globals.css): only Waha's places speak.
  calm: {
    url: "/api/tiles/light/{z}/{x}/{y}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 16,
    label: "هادية",
    labelEn: "Calm",
  },
  streets: {
    url: "/api/tiles/streets/{z}/{x}/{y}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
    label: "شوارع",
    labelEn: "Streets",
  },
  satellite: {
    url: "/api/tiles/satellite/{z}/{x}/{y}",
    attribution: "Tiles &copy; Esri, Maxar",
    maxZoom: 19,
    label: "أقمار",
    labelEn: "Satellite",
  },
  terrain: {
    url: "/api/tiles/terrain/{z}/{x}/{y}",
    attribution: "© OpenStreetMap, SRTM | © OpenTopoMap",
    maxZoom: 17,
    label: "تضاريس",
    labelEn: "Terrain",
  },
  dark: {
    url: "/api/tiles/dark/{z}/{x}/{y}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
    label: "ليلي",
    labelEn: "Night",
  },
};

/* ── Icons ─────────────────────────────────────────────── */

/** Line icons for each place, drawn in white on the pin (no emoji, so every phone shows the same). */
const PLACE_ICON: Record<string, string> = {
  // sea: waves
  safaga: '<path d="M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 17c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>',
  // oasis: palm
  siwa: '<path d="M12 22V11"/><path d="M12 11c-1-3-4-4-7-3"/><path d="M12 11c1-3 4-4 7-3"/><path d="M12 11c-3 0-5 2-6 4"/><path d="M12 11c3 0 5 2 6 4"/>',
  fayoum: '<path d="M12 22V11"/><path d="M12 11c-1-3-4-4-7-3"/><path d="M12 11c1-3 4-4 7-3"/><path d="M12 11c-3 0-5 2-6 4"/><path d="M12 11c3 0 5 2 6 4"/>',
  // mountains
  sinai: '<path d="M2 20 9 7l4 7 3-4 6 10Z"/>',
  "wadi-degla": '<path d="M3 20V9l5-4v15"/><path d="M21 20V9l-5-4v15"/><path d="M8 20h8"/>',
  // desert: dune and sun
  bahariya: '<circle cx="16" cy="7" r="3"/><path d="M2 19c4-5 8-5 12-2 2 1.5 5 1 8-1"/>',
  // farm: leaf
  "shagie-farms": '<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19 13 11"/>',
};

/** Where each name sits around its pin, so the three places near Cairo don't cover each other. */
const LABEL_SIDE: Record<string, "below" | "above" | "east" | "west"> = {
  "shagie-farms": "above",
  "wadi-degla": "east",
  fayoum: "west",
  sinai: "above",
};

/**
 * Room to leave around the places so the panel never covers them. On phones the panel is a
 * bottom sheet; on wide screens it is a card on the reading-start side (right in Arabic).
 */
function panelPadding(el: HTMLElement): { tl: L.Point; br: L.Point } {
  const phone = el.clientWidth < 768;
  if (phone) return { tl: L.point(60, 64), br: L.point(24, Math.round(el.clientHeight * 0.5)) };
  const rtl = el.closest("[dir]")?.getAttribute("dir") !== "ltr";
  const card = 480;
  return rtl ? { tl: L.point(90, 64), br: L.point(card, 48) } : { tl: L.point(card, 64), br: L.point(90, 48) };
}

function esc(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function destinationIcon(id: string, name: string, color: string, size = 44, dim = false, recommended = false, season: "best" | "ok" | "off" = "off") {
  const star = recommended
    ? `<span style="position:absolute;top:-6px;inset-inline-end:-6px;width:22px;height:22px;background:#f2b33d;border:2px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.4)"><svg width="12" height="12" viewBox="0 0 24 24" fill="#12394d"><path d="m12 2 3 7h7l-5.5 4.5L18.5 21 12 16.8 5.5 21l2-7.5L2 9h7Z"/></svg></span>`
    : "";
  const glyph = PLACE_ICON[id] ?? '<circle cx="12" cy="12" r="4"/>';
  // One brand colour for every place; the suggested place is olive.
  const fill = recommended ? "#91b149" : "#12394d";
  const stroke = recommended ? "#12394d" : "#fff";
  void color;
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position:relative;width:${size}px;height:${size}px;opacity:${dim ? 0.35 : 1};transition:opacity .4s">
        <div style="position:absolute;inset:0;background:${fill};border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 6px 16px rgba(18,57,77,.35)"></div>
        <svg style="position:absolute;inset:0;margin:auto;width:${size * 0.5}px;height:${size * 0.5}px" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg>
        ${star}
        <span class="wm-label" style="position:absolute;${labelPos(LABEL_SIDE[id] ?? "below", size)}"><i style="width:7px;height:7px;border-radius:50%;background:${SEASON_DOT[season]};display:inline-block"></i>${esc(name)}</span>
      </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
  });
}

function labelPos(side: "below" | "above" | "east" | "west", size: number) {
  if (side === "above") return `bottom:${size + 6}px;left:50%;transform:translateX(-50%)`;
  if (side === "east") return `left:${size + 4}px;top:${size * 0.18}px`;
  if (side === "west") return `right:${size + 4}px;top:${size * 0.18}px`;
  return `top:${size + 4}px;left:50%;transform:translateX(-50%)`;
}

function subSiteIcon(name: string, selected: boolean) {
  const short = name.length > 22 ? name.slice(0, 21) + "…" : name;
  return L.divIcon({
    className: "sub-site-marker",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:3px;font-family:Cairo,sans-serif">
        <span style="width:${selected ? 22 : 18}px;height:${selected ? 22 : 18}px;background:${selected ? "#91b149" : "#fff"};border:3px solid ${selected ? "#fff" : "#91b149"};border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.3)"></span>
        <span class="wm-label">${esc(short)}</span>
      </div>`,
    iconSize: [140, 46],
    iconAnchor: [70, 11],
  });
}

/**
 * Forces Leaflet to re-measure its container after mount and whenever
 * the window resizes. Without this, a <MapContainer> placed inside an
 * `absolute inset-0` wrapper often ends up with a 0-height tile-pane
 * and tiles never paint.
 */
function MapInvalidator() {
  const map = useMap();
  useEffect(() => {
    const invalidate = () => map.invalidateSize({ animate: false });

    // Re-measure now + a few frames later (covers font loading, layout
    // reflow from fixed/absolute siblings, etc.)
    invalidate();
    const t1 = setTimeout(invalidate, 100);
    const t2 = setTimeout(invalidate, 400);
    const t3 = setTimeout(invalidate, 1200);

    window.addEventListener("resize", invalidate);

    // ResizeObserver on the map container itself — catches the case
    // where a parent lays out after Leaflet mounted.
    const container = map.getContainer();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(invalidate);
      ro.observe(container);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("resize", invalidate);
      ro?.disconnect();
    };
  }, [map]);
  return null;
}

/** First view: every place in sight, above the bottom panel. */
function FitAll({ points }: { points: [number, number][] }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !points.length) return;
    // Wait a frame or two so the container has its real size.
    const t = setTimeout(() => {
      done.current = true;
      map.invalidateSize({ animate: false });
      const el = map.getContainer();
      const pad = panelPadding(el);
      // The first panel is short, so on phones a third of the height is enough room.
      const br = el.clientWidth < 768 ? L.point(24, Math.round(el.clientHeight * 0.34)) : pad.br;
      map.fitBounds(L.latLngBounds(points), {
        paddingTopLeft: pad.tl,
        paddingBottomRight: br,
        maxZoom: 7,
        animate: false,
      });
    }, 120);
    return () => clearTimeout(t);
    // Runs once per mount; the place list never changes while the map is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);
  return null;
}

/* ── Camera controller ─────────────────────────────────── */

/**
 * Moves the camera to a place. With its healing sites shown, it frames the place and all its sites;
 * on phones it keeps them above the bottom panel. Reduced-motion users get a jump, not a flight.
 */
function CameraController({ points, zoom }: { points: [number, number][]; zoom: number }) {
  const map = useMap();
  const key = points.map((p) => p.map((n) => n.toFixed(4)).join(",")).join("|") + "@" + zoom;
  const last = useRef("");
  useEffect(() => {
    if (!points.length || last.current === key) return;
    last.current = key;
    const pad = panelPadding(map.getContainer());
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const opts = { paddingTopLeft: pad.tl, paddingBottomRight: pad.br, maxZoom: zoom };
    const bounds = L.latLngBounds(points);
    if (calm) map.fitBounds(bounds, { ...opts, animate: false });
    else map.flyToBounds(bounds, { ...opts, duration: 1.4 });
  }, [key, map, points, zoom]);
  return null;
}

/* ── Main map ──────────────────────────────────────────── */

interface Props {
  destinations: DestinationFull[];
  subSites: TherapeuticSite[];
  recommendation: Recommendation | null;
  highlighted: string | null; // currently focused destination id
  showSubSites: boolean;
  onSelectDestination: (id: string) => void;
  /** Optional treatment filter — pins not matching get extra-dim */
  treatmentFilter?: string | null;
  /** Optional search query — filters destinations + sub-sites */
  searchQuery?: string;
  /** Tapping a healing site inside a place selects it (details show in the page's panel). */
  selectedSite?: string | null;
  onSelectSite?: (id: string) => void;
  /** Page-level buttons (share, restart) that sit at the end of the map's control column. */
  extraControls?: ReactNode;
  /** Draw the road from Cairo to this place. */
  roadTo?: string | null;
  /** Told when the visitor's location is found. */
  onUserLocation?: (at: [number, number]) => void;
}

export default function StoryMap({
  destinations,
  subSites,
  recommendation,
  highlighted,
  showSubSites,
  onSelectDestination,
  treatmentFilter,
  searchQuery,
  selectedSite = null,
  onSelectSite,
  extraControls,
  roadTo = null,
  onUserLocation,
}: Props) {
  const { locale } = useTranslations();
  const [mapStyle, setMapStyle] = useState<MapStyle>("calm");
  const [tileError, setTileError] = useState(false);
  const [tilesSeen, setTilesSeen] = useState(0);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const tile = TILE_CONFIG[mapStyle];

  // Reset error state when switching styles — gives the new provider a fresh chance
  useEffect(() => {
    const id = setTimeout(() => { setTileError(false); setTilesSeen(0); }, 0);
    return () => clearTimeout(id);
  }, [mapStyle]);

  // Auto-switch to dark tiles when user prefers dark mode (only on first mount)
  useEffect(() => {
    if (typeof window === "undefined") return;
    // Follow the site's own theme (which already follows the device unless the visitor chose).
    if (document.documentElement.classList.contains("dark")) {
      const id = setTimeout(() => setMapStyle("dark"), 0);
      return () => clearTimeout(id);
    }
  }, []);

  const highlightedDest = useMemo(
    () => destinations.find((d) => d.id === highlighted) ?? null,
    [destinations, highlighted],
  );

  const normalizedSearch = (searchQuery || "").trim().toLowerCase();

  const matchesSearch = useCallback(
    (text: string) =>
      !normalizedSearch || text.toLowerCase().includes(normalizedSearch),
    [normalizedSearch],
  );

  const visibleSubSites = useMemo(() => {
    if (!showSubSites || !highlighted) return [];
    return subSites
      .filter((s) => s.destinationId === highlighted)
      .filter(
        (s) =>
          matchesSearch(s.name) ||
          matchesSearch(s.subtitle) ||
          s.treatments.some((t) => matchesSearch(t)),
      );
  }, [subSites, showSubSites, highlighted, matchesSearch]);

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setLocating(false);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const at: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(at);
        onUserLocation?.(at);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }, [onUserLocation]);

  const road = roadTo ? ROADS[roadTo] : undefined;

  const cameraPoints = useMemo<[number, number][]>(() => {
    if (!highlightedDest) return [];
    const pts: [number, number][] = [[highlightedDest.lat, highlightedDest.lng]];
    if (showSubSites) subSites.filter((s) => s.destinationId === highlightedDest.id).forEach((s) => pts.push([s.lat, s.lng]));
    return pts;
  }, [highlightedDest, showSubSites, subSites]);

  const cameraZoom = showSubSites ? 11 : 7;

  // If no tiles have loaded after ~4s, assume they failed and show a fallback banner.
  const showTileFailureBanner = tileError && tilesSeen === 0;

  return (
    <div className="relative w-full h-full">
      {/* Decorative base layer: stylized Egypt outline visible when tiles fail.
          Sits under the leaflet container so loaded tiles always cover it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none hidden dark:block"
        style={{
          background:
            "radial-gradient(ellipse at 30% 40%, #1a3a4f 0%, #0e1e2b 55%, #070d15 100%)",
          backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
            `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800' preserveAspectRatio='xMidYMid meet'>
              <defs>
                <pattern id='grid' width='40' height='40' patternUnits='userSpaceOnUse'>
                  <path d='M 40 0 L 0 0 0 40' fill='none' stroke='rgba(145,177,73,0.06)' stroke-width='1'/>
                </pattern>
              </defs>
              <rect width='800' height='800' fill='url(%23grid)' />
              <!-- Simplified Egypt outline (approximate) -->
              <path d='M 200 180 L 560 180 L 640 200 L 680 260 L 700 340 L 680 420 L 650 480 L 600 540 L 540 580 L 480 600 L 420 620 L 380 640 L 340 620 L 320 580 L 300 540 L 290 480 L 280 420 L 260 360 L 240 300 L 220 240 Z'
                    fill='rgba(145,177,73,0.08)' stroke='rgba(145,177,73,0.25)' stroke-width='2' stroke-dasharray='4 4' />
              <!-- Nile river -->
              <path d='M 420 620 Q 400 500 410 400 Q 420 300 400 220' fill='none' stroke='rgba(100,180,220,0.3)' stroke-width='3' stroke-linecap='round' />
              <!-- Red Sea hint -->
              <path d='M 560 280 Q 600 380 580 500' fill='none' stroke='rgba(220,100,100,0.15)' stroke-width='8' stroke-linecap='round' />
            </svg>`,
          )}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      <MapContainer
        center={[26.8, 30.8]}
        zoom={6}
        minZoom={4}
        zoomSnap={0.25}
        maxZoom={tile.maxZoom}
        className="w-full h-full relative"
        style={{ background: "transparent" }}
        zoomControl={false}
      >
      <TileLayer
        key={mapStyle}
        attribution={tile.attribution}
        url={tile.url}
        className={`tiles-${mapStyle}`}
        maxZoom={tile.maxZoom}
        eventHandlers={{
          tileload: () => {
            setTilesSeen((n) => n + 1);
            setTileError(false);
          },
          tileerror: () => setTileError(true),
        }}
      />

      <MapInvalidator />
      {!highlighted && <FitAll points={destinations.map((d) => [d.lat, d.lng] as [number, number])} />}
      <CameraController points={cameraPoints} zoom={cameraZoom} />

      {road && (
        <Polyline
          positions={road.p.map(([lng, lat]) => [lat, lng] as [number, number])}
          pathOptions={{ color: "#5a7a1f", weight: 5, opacity: 0.9, dashArray: "2 9", lineCap: "round", className: "wm-road" }}
          interactive={false}
        />
      )}

      {/* Cairo: a small dot where the drawn road starts (Wadi Degla's pin sits next to it, so no label) */}
      {road && (
        <CircleMarker
          center={[30.044, 31.235]}
          radius={5}
          interactive={false}
          pathOptions={{ color: "#fff", weight: 2, fillColor: "#12394d", fillOpacity: 1 }}
        />
      )}

      {/* Destination pins */}
      {destinations.map((dest) => {
        const isRecommended =
          recommendation && dest.id === recommendation.destinationId;
        const isHighlighted = highlighted === dest.id;
        // Filter match — dim pins that don't match the active treatment filter.
        const wanted = treatmentFilter ? (NEED_TO_TREATMENTS[treatmentFilter] ?? [treatmentFilter]) : null;
        const matchesFilter = !wanted || dest.treatments?.some((t) => wanted.includes(t));
        const matchesQuery =
          !normalizedSearch ||
          matchesSearch(dest.name) ||
          matchesSearch(dest.description || "") ||
          (dest.treatments || []).some((t) => matchesSearch(t));
        // Dim unrelated pins when a destination is focused OR filter doesn't match.
        const dim =
          (highlighted !== null && !isHighlighted && !isRecommended) ||
          !matchesFilter ||
          !matchesQuery;
        // Build a descriptive alt label for screen readers.
        const ariaLabel = [
          dest.name,
          dest.environment,
          isRecommended ? (locale === "en" ? "Your suggested destination" : "وجهتك المقترحة") : "",
          {
            best: locale === "en" ? "In season now" : "وقته دلوقتي",
            ok: locale === "en" ? "A fair time now" : "وقت مناسب دلوقتي",
            off: locale === "en" ? "Not its season now" : "مش وقته دلوقتي",
          }[getSeasonLabel(dest.bestMonths, dest.okMonths)],
          dim ? (locale === "en" ? "(not matching your search)" : "(غير مناسبة لبحثك)") : "",
          dest.treatments?.length
            ? locale === "en"
              ? `Treats: ${dest.treatments.join(", ")}`
              : `تعالج: ${dest.treatments.join("، ")}`
            : "",
        ]
          .filter(Boolean)
          .join(" — ");

        return (
          <Fragment key={dest.id}>
            {/* Soft halo behind the recommended or highlighted pin */}
            {(isRecommended || isHighlighted) && (
              <CircleMarker
                center={[dest.lat, dest.lng]}
                radius={isRecommended ? 30 : 22}
                pathOptions={{
                  color: dest.color,
                  fillColor: dest.color,
                  fillOpacity: 0.15,
                  weight: 0,
                }}
              />
            )}
            <Marker
              position={[dest.lat, dest.lng]}
              icon={destinationIcon(dest.id, dest.name, dest.color, isRecommended ? 52 : 42, dim, !!isRecommended, getSeasonLabel(dest.bestMonths, dest.okMonths))}
              alt={ariaLabel}
              title={dest.name}
              keyboard={true}
              zIndexOffset={isRecommended || isHighlighted ? 500 : 0}
              eventHandlers={{ click: () => onSelectDestination(dest.id) }}
            />
          </Fragment>
        );
      })}

      {/* Sub-site pins (shown only when a destination is focused) */}
      {visibleSubSites.map((site) => (
        <Marker
          key={site.id}
          position={[site.lat, site.lng]}
          icon={subSiteIcon(site.name, selectedSite === site.id)}
          alt={`${site.name} — ${site.subtitle}`}
          title={site.name}
          keyboard={true}
          eventHandlers={{ click: () => onSelectSite?.(site.id) }}
        />
      ))}

      {/* User location marker — shows current position when geolocation is granted */}
      {userLocation && (
        <>
          <CircleMarker
            center={userLocation}
            radius={24}
            pathOptions={{
              color: "#3b82f6",
              fillColor: "#3b82f6",
              fillOpacity: 0.15,
              weight: 0,
            }}
          />
          <CircleMarker
            center={userLocation}
            radius={8}
            pathOptions={{
              color: "white",
              fillColor: "#3b82f6",
              fillOpacity: 1,
              weight: 3,
            }}
          />
          <UserLocationCamera target={userLocation} />
        </>
      )}

      {/* Zoom + locate controls */}
      <MapControls
        onLocate={handleLocateMe}
        locating={locating}
        locale={locale}
        mapStyle={mapStyle}
        onStyleChange={setMapStyle}
        extra={extraControls}
      />
    </MapContainer>

      {/* Offline / tile-error banner — shown when tiles can't load.
          Positioned below all the map controls (zoom + style switcher
          sit at ~60-130px from top). */}
      {showTileFailureBanner && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-[500] pointer-events-none"
          dir={locale === "en" ? "ltr" : "rtl"}
          style={{ top: "calc(env(safe-area-inset-top) + 140px)" }}
        >
          <div className="pointer-events-auto bg-[#1d5770]/95 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/15 shadow-lg flex items-center gap-1.5 max-w-[88vw]">
            <span className="truncate">
              {locale === "en"
                ? "The map pictures did not load. Places still work."
                : "صور الخريطة ما اتحمّلتش، بس الأماكن شغالة."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Recenters the map on the user's location when it becomes available.
 * Only fires once per location update (not on every re-render).
 */
function UserLocationCamera({ target }: { target: [number, number] }) {
  const map = useMap();
  const lastTarget = useRef<string | null>(null);
  useEffect(() => {
    const key = `${target[0]},${target[1]}`;
    if (lastTarget.current === key) return;
    lastTarget.current = key;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) map.setView(target, 10);
    else map.flyTo(target, 10, { duration: 1.5 });
  }, [target, map]);
  return null;
}

const ctrlBtn =
  "flex h-11 w-11 items-center justify-center bg-[#fffaf0]/95 text-[#12394d] backdrop-blur-md hover:bg-white disabled:opacity-60 dark:bg-[#12394d]/92 dark:text-white dark:hover:bg-[#12394d]";

/** One column of map controls at the inline end: zoom, locate, map type, then page buttons. */
function MapControls({
  onLocate,
  locating,
  locale,
  mapStyle,
  onStyleChange,
  extra,
}: {
  onLocate: () => void;
  locating: boolean;
  locale: string;
  mapStyle: MapStyle;
  onStyleChange: (s: MapStyle) => void;
  extra?: ReactNode;
}) {
  const map = useMap();
  const en = locale === "en";
  const [open, setOpen] = useState(false);
  const styles: MapStyle[] = ["calm", "dark", "streets", "satellite", "terrain"];
  const ref = useRef<HTMLDivElement>(null);

  // Clicks inside the controls must not pan or zoom the map underneath.
  useEffect(() => {
    if (ref.current) {
      L.DomEvent.disableClickPropagation(ref.current);
      L.DomEvent.disableScrollPropagation(ref.current);
    }
  }, []);

  return (
    <div
      ref={ref}
      className={`absolute z-[1000] flex flex-col gap-2 ${en ? "right-3" : "left-3"}`}
      style={{ top: "max(12px, env(safe-area-inset-top))" }}
    >
      <div className="flex flex-col overflow-hidden rounded-xl border border-[#12394d]/15 dark:border-white/15 shadow-[0_4px_12px_rgba(0,0,0,0.25)]">
        <button type="button" onClick={() => map.zoomIn()} aria-label={en ? "Zoom in" : "تكبير"} className={`${ctrlBtn} border-b border-[#12394d]/10 dark:border-white/10 text-xl font-bold`}>
          +
        </button>
        <button type="button" onClick={() => map.zoomOut()} aria-label={en ? "Zoom out" : "تصغير"} className={`${ctrlBtn} text-xl font-bold`}>
          −
        </button>
      </div>

      <button
        type="button"
        onClick={onLocate}
        disabled={locating}
        aria-label={locating ? (en ? "Finding you" : "بنحدد مكانك") : en ? "Show where I am" : "ورّيني مكاني"}
        title={en ? "Show where I am" : "ورّيني مكاني"}
        className={`${ctrlBtn} rounded-xl border border-[#12394d]/15 dark:border-white/15`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={en ? "Map type" : "نوع الخريطة"}
          title={en ? "Map type" : "نوع الخريطة"}
          className={`${ctrlBtn} rounded-xl border border-[#12394d]/15 dark:border-white/15`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3 9 5-9 5-9-5Z" />
            <path d="m3 13 9 5 9-5" />
          </svg>
        </button>
        {open && (
          <ul
            className={`absolute top-0 flex flex-col overflow-hidden rounded-xl border border-[#12394d]/15 dark:border-white/15 bg-[#fffaf0]/97 dark:bg-[#12394d]/95 shadow-lg backdrop-blur-md ${en ? "right-full mr-2" : "left-full ml-2"}`}
            dir={en ? "ltr" : "rtl"}
          >
            {styles.map((st) => (
              <li key={st}>
                <button
                  type="button"
                  aria-pressed={mapStyle === st}
                  onClick={() => {
                    onStyleChange(st);
                    setOpen(false);
                  }}
                  className={`block min-h-11 w-full whitespace-nowrap px-4 text-start text-sm font-semibold ${mapStyle === st ? "bg-[#91b149] text-[#0a0f14]" : "text-[#12394d] dark:text-white hover:bg-[#12394d]/10 dark:hover:bg-white/10"}`}
                >
                  {en ? TILE_CONFIG[st].labelEn : TILE_CONFIG[st].label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {extra}
    </div>
  );
}
