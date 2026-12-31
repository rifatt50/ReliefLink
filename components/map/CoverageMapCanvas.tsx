"use client";

import "leaflet/dist/leaflet.css";
import { Fragment, useEffect, useRef, useState } from "react";
import L, { type CircleMarker as LeafletCircleMarker } from "leaflet";
import { Maximize2, MousePointerClick } from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  COVERAGE_STATUS_META,
  type AreaCoverageDetail,
  type CoverageStatus,
} from "@/lib/domain/types";
import { formatNumber, toBengaliDigits } from "@/lib/i18n/dictionary";

interface CoverageMapCanvasProps {
  areas: AreaCoverageDetail[];
  selectedAreaId?: string | null;
  focusSignal?: number;
  visibilityKey?: string;
  onSelectArea?: (areaId: string) => void;
  onClearSelection?: () => void;
  heightClass?: string;
  borderless?: boolean;
}

const DEFAULT_CENTER: [number, number] = [22.85, 91.28];
const DEFAULT_ZOOM = 9;

export const BANGLA_STATUS_LABELS: Record<CoverageStatus, string> = {
  uncovered: "ত্রাণ পৌঁছায়নি",
  partial: "আংশিক কভারেজ",
  covered: "ত্রাণ পৌঁছেছে",
};

function MapFocusController({
  areas,
  selectedAreaId,
  focusSignal,
  visibilityKey,
  markerRefs,
  resetSignal,
}: {
  areas: AreaCoverageDetail[];
  selectedAreaId?: string | null;
  focusSignal: number;
  visibilityKey: string;
  markerRefs: React.RefObject<Map<string, LeafletCircleMarker>>;
  resetSignal: number;
}) {
  const map = useMap();
  const lastResetSignal = useRef(resetSignal);
  const wasZeroSizedRef = useRef(false);
  const prevVisibilityKeyRef = useRef(visibilityKey);

  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      if (container.clientWidth <= 0 || container.clientHeight <= 0) {
        wasZeroSizedRef.current = true;
        return;
      }
      map.invalidateSize({ animate: false, pan: false });
      wasZeroSizedRef.current = false;
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    const container = map.getContainer();
    const rafId = requestAnimationFrame(() => {
      if (container.clientWidth <= 0 || container.clientHeight <= 0) {
        wasZeroSizedRef.current = true;
        return;
      }
      map.invalidateSize({ animate: false, pan: false });
      wasZeroSizedRef.current = false;
    });
    return () => cancelAnimationFrame(rafId);
  }, [map, visibilityKey]);

  useEffect(() => {
    const switchedTab = prevVisibilityKeyRef.current !== visibilityKey;
    prevVisibilityKeyRef.current = visibilityKey;

    if (!selectedAreaId) return;
    const target = areas.find((a) => a.areaId === selectedAreaId);
    if (!target) return;

    const container = map.getContainer();
    let moveEndAttached = false;

    const openTargetPopup = () => {
      moveEndAttached = false;
      markerRefs.current?.get(selectedAreaId)?.openPopup();
    };

    const rafId = requestAnimationFrame(() => {
      if (container.clientWidth <= 0 || container.clientHeight <= 0) {
        wasZeroSizedRef.current = true;
        return;
      }

      const previousSize = map.getSize();
      const cameFromZero =
        wasZeroSizedRef.current ||
        previousSize.x <= 0 ||
        previousSize.y <= 0;

      map.invalidateSize({ animate: false, pan: false });
      wasZeroSizedRef.current = false;

      const size = map.getSize();
      if (size.x <= 0 || size.y <= 0) {
        return;
      }

      const currentZoom = map.getZoom();
      const safeCurrentZoom = Number.isFinite(currentZoom)
        ? currentZoom
        : DEFAULT_ZOOM;
      const targetZoom = Math.min(Math.max(safeCurrentZoom, 11), 12);

      const markerPoint = map.project([target.lat, target.lng], targetZoom);
      const popupOffsetY = size.y < 420 ? 80 : 110;
      const offsetPoint = L.point(markerPoint.x, markerPoint.y - popupOffsetY);
      const offsetCenter = map.unproject(offsetPoint, targetZoom);

      if (
        !Number.isFinite(offsetCenter.lat) ||
        !Number.isFinite(offsetCenter.lng)
      ) {
        return;
      }

      const currentCenterPoint = map.project(map.getCenter(), safeCurrentZoom);
      const alreadyFocused =
        Math.abs(safeCurrentZoom - targetZoom) < 0.05 &&
        currentCenterPoint.distanceTo(offsetPoint) < 2;

      if (switchedTab || cameFromZero || alreadyFocused) {
        map.stop();
        map.setView(offsetCenter, targetZoom, { animate: false });
        openTargetPopup();
        return;
      }

      map.stop();
      moveEndAttached = true;
      map.once("moveend", openTargetPopup);
      try {
        map.flyTo(offsetCenter, targetZoom, { duration: 0.45 });
      } catch {
        if (moveEndAttached) {
          map.off("moveend", openTargetPopup);
          moveEndAttached = false;
        }
        map.setView(offsetCenter, targetZoom, { animate: false });
        openTargetPopup();
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (moveEndAttached) {
        map.off("moveend", openTargetPopup);
      }
    };
  }, [areas, focusSignal, map, markerRefs, selectedAreaId, visibilityKey]);

  useEffect(() => {
    if (resetSignal === lastResetSignal.current) return;
    lastResetSignal.current = resetSignal;

    const container = map.getContainer();
    if (container.clientWidth <= 0 || container.clientHeight <= 0) {
      return;
    }

    map.invalidateSize({ animate: false, pan: false });
    map.closePopup();
    if (areas.length > 0) {
      const bounds = L.latLngBounds(areas.map((a) => [a.lat, a.lng]));
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11 });
    } else {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: false });
    }
  }, [areas, map, resetSignal]);

  return null;
}

export function CoverageMapCanvas({
  areas,
  selectedAreaId = null,
  focusSignal = 0,
  visibilityKey = "visible",
  onSelectArea,
  onClearSelection,
  heightClass = "h-[420px]",
  borderless = false,
}: CoverageMapCanvasProps) {
  const { t } = useLanguage();
  const markerRefs = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div
      className={`relative z-0 w-full overflow-hidden bg-surface-secondary ${
        borderless ? "" : "rounded-2xl border border-border shadow-2xs"
      } ${heightClass}`}
    >
      <MapContainer
        center={DEFAULT_CENTER}
        className="h-full w-full"
        doubleClickZoom
        maxZoom={16}
        minZoom={7}
        scrollWheelZoom
        wheelPxPerZoomLevel={90}
        zoom={DEFAULT_ZOOM}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFocusController
          areas={areas}
          focusSignal={focusSignal}
          markerRefs={markerRefs}
          resetSignal={resetSignal}
          selectedAreaId={selectedAreaId}
          visibilityKey={visibilityKey}
        />

        {areas.map((area) => {
          const meta = COVERAGE_STATUS_META[area.status];
          const banglaStatus = BANGLA_STATUS_LABELS[area.status];
          const isSelected = selectedAreaId === area.areaId;
          const baseHalo = Math.min(
            24,
            Math.max(
              14,
              Math.round(11 + Math.sqrt(area.affectedHouseholds) * 0.42),
            ),
          );

          return (
            <Fragment key={area.areaId}>
              <CircleMarker
                center={[area.lat, area.lng]}
                interactive={false}
                pathOptions={{
                  color: meta.hex,
                  weight: isSelected ? 2.5 : 1,
                  opacity: isSelected ? 0.85 : 0.35,
                  fillColor: meta.hex,
                  fillOpacity: isSelected ? 0.24 : 0.14,
                  dashArray: isSelected ? "5 4" : "",
                }}
                radius={isSelected ? baseHalo + 6 : baseHalo}
              />

              <CircleMarker
                ref={(node) => {
                  if (node) {
                    markerRefs.current.set(area.areaId, node);
                  } else {
                    markerRefs.current.delete(area.areaId);
                  }
                }}
                center={[area.lat, area.lng]}
                eventHandlers={{
                  click: () => onSelectArea?.(area.areaId),
                }}
                pathOptions={{
                  color: "#ffffff",
                  weight: isSelected ? 3.5 : 2.5,
                  fillColor: meta.hex,
                  fillOpacity: 0.96,
                }}
                radius={isSelected ? 10 : 7.5}
              >
                <Tooltip
                  className="relieflink-tooltip"
                  direction="top"
                  offset={[0, -12]}
                  opacity={0.98}
                >
                  <div className="flex flex-col gap-0.5 text-xs">
                    <span className="font-display font-bold text-foreground">
                      {area.name}
                    </span>
                    <span
                      className="font-bengali text-[11px] font-semibold tabular-nums"
                      lang="bn"
                      style={{ color: meta.hex }}
                    >
                      {banglaStatus} · {toBengaliDigits(area.coveragePct)}%
                    </span>
                  </div>
                </Tooltip>

                <Popup
                  autoPan
                  autoPanPaddingBottomRight={[12, 16]}
                  autoPanPaddingTopLeft={[12, 56]}
                  className="relieflink-popup"
                  maxWidth={285}
                  minWidth={220}
                  offset={[0, -8]}
                >
                  <div className="w-[232px] p-3 text-xs sm:w-[265px] sm:p-3.5">
                    <div>
                      <p className="pe-5 font-display text-sm font-bold leading-snug text-foreground">
                        {area.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {area.upazila}, {area.district}
                      </p>
                    </div>

                    <span
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-bengali text-[11px] font-semibold tabular-nums"
                      lang="bn"
                      style={{
                        backgroundColor: `${meta.hex}18`,
                        color: meta.hex,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: meta.hex }}
                      />
                      {banglaStatus} · {toBengaliDigits(area.coveragePct)}%
                    </span>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-secondary">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(0, area.coveragePct))}%`,
                          backgroundColor: meta.hex,
                        }}
                      />
                    </div>

                    <div
                      className="mt-2.5 space-y-2 border-t border-separator pt-2.5 font-bengali leading-relaxed"
                      lang="bn"
                    >
                      <p className="text-foreground">
                        <span className="font-semibold">সহায়তা পেয়েছে:</span>{" "}
                        <strong className="font-bold tabular-nums">
                          {formatNumber(area.householdsReached, "bn")} /{" "}
                          {formatNumber(area.affectedHouseholds, "bn")}
                        </strong>{" "}
                        টি পরিবার
                      </p>

                      <div>
                        <p className="font-semibold text-foreground">
                          ত্রাণ দিয়েছে ({formatNumber(area.deliveredCount, "bn")}):
                        </p>
                        <p className="mt-0.5 text-muted">
                          {area.deliveredOrgs.length > 0
                            ? area.deliveredOrgs.join(", ")
                            : "এখনো কোনো সংস্থা পৌঁছায়নি"}
                        </p>
                      </div>

                      <div>
                        <p className="font-semibold text-foreground">
                          পরিকল্পিত বিতরণ ({formatNumber(area.plannedCount, "bn")}):
                        </p>
                        <p className="mt-0.5 text-muted">
                          {area.plannedOrgs.length > 0
                            ? area.plannedOrgs.join(", ")
                            : "কোনো পরিকল্পিত বিতরণ নেই"}
                        </p>
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            </Fragment>
          );
        })}
      </MapContainer>

      {/* Top-Right Fit All Zones Button */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setResetSignal((prev) => prev + 1);
            onClearSelection?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface/95 px-2 py-1 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-accent/40 hover:text-accent sm:px-2.5 sm:py-1.5 sm:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Maximize2 aria-hidden="true" className="size-3.5 text-accent" />
          <span>{t.mapPage.fitAllZonesBtn}</span>
        </button>
      </div>

      {/* Bottom-Left Scroll Interaction Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] hidden items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-muted shadow-2xs backdrop-blur-xs sm:inline-flex">
        <MousePointerClick
          aria-hidden="true"
          className="size-3 text-accent"
        />
        <span>{t.mapPage.scrollZoomHint}</span>
      </div>
    </div>
  );
}
