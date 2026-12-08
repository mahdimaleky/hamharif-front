'use client';

import { useCallback, useMemo, useState } from 'react';

import { calculateDistanceKm, type GeoCoords } from '@/hooks/shared/useGeolocation';

export interface MapVenueItem {
  id: string;
  slug: string;
  name: string;
  address?: string;
  metroStationName?: string;
  ratingAverage?: number;
  isFamilyApproved?: boolean;
  minHourlyRateIrr?: number;
  distanceKm?: number;
  latitude?: number;
  longitude?: number;
}

export interface ProjectedPin {
  venue: MapVenueItem;
  xPercent: number;
  yPercent: number;
  computedDistanceKm: number | null;
}

export interface OsmTileInfo {
  key: string;
  url: string;
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  heightPercent: number;
}

const DEFAULT_CENTER = { latitude: 35.6892, longitude: 51.389 }; // Tehran
const MIN_ZOOM = 9;
const MAX_ZOOM = 16;

function lngToWorldX(lng: number, zoom: number): number {
  return ((lng + 180) / 360) * Math.pow(2, zoom);
}

function latToWorldY(lat: number, zoom: number): number {
  const clamped = Math.max(-85, Math.min(85, lat));
  const rad = (clamped * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom)
  );
}

/**
 * Lightweight, extensible Web Mercator map projection hook
 * connecting real venue coordinates & user geolocation without external bloat.
 */
export function useVenueMap(params: {
  venues: MapVenueItem[];
  userLocation?: GeoCoords | null;
  initialZoom?: number;
}) {
  const geoVenues = useMemo(
    () =>
      params.venues.filter(
        (v): v is MapVenueItem & { latitude: number; longitude: number } =>
          typeof v.latitude === 'number' &&
          typeof v.longitude === 'number' &&
          !Number.isNaN(v.latitude) &&
          !Number.isNaN(v.longitude),
      ),
    [params.venues],
  );

  const defaultCenter = useMemo(() => {
    const first = geoVenues[0];
    if (geoVenues.length === 1 && first) {
      return { latitude: first.latitude, longitude: first.longitude };
    }
    if (geoVenues.length > 1) {
      const sum = geoVenues.reduce(
        (acc, v) => ({ lat: acc.lat + v.latitude, lng: acc.lng + v.longitude }),
        { lat: 0, lng: 0 },
      );
      return {
        latitude: sum.lat / geoVenues.length,
        longitude: sum.lng / geoVenues.length,
      };
    }
    if (params.userLocation) {
      return {
        latitude: params.userLocation.latitude,
        longitude: params.userLocation.longitude,
      };
    }
    return DEFAULT_CENTER;
  }, [geoVenues, params.userLocation]);

  const [zoom, setZoom] = useState(params.initialZoom ?? (geoVenues.length === 1 ? 15 : 12));
  const [centerOverride, setCenterOverride] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(
    geoVenues[0]?.id ?? null,
  );
  const [tilesBlocked, setTilesBlocked] = useState(false);

  const activeCenter = centerOverride ?? defaultCenter;

  // Viewport span in world-tile units (approx 2.6 x 1.8 tiles visible)
  const spanX = 2.6;
  const spanY = 1.75;
  const centerWX = lngToWorldX(activeCenter.longitude, zoom);
  const centerWY = latToWorldY(activeCenter.latitude, zoom);
  const minWX = centerWX - spanX / 2;
  const minWY = centerWY - spanY / 2;

  const projectCoord = useCallback(
    (lat: number, lng: number) => {
      const wx = lngToWorldX(lng, zoom);
      const wy = latToWorldY(lat, zoom);
      return {
        xPercent: ((wx - minWX) / spanX) * 100,
        yPercent: ((wy - minWY) / spanY) * 100,
      };
    },
    [minWX, minWY, spanX, spanY, zoom],
  );

  const pins: ProjectedPin[] = useMemo(
    () =>
      geoVenues.map((venue) => {
        const pos = projectCoord(venue.latitude, venue.longitude);
        const computedDistanceKm =
          typeof venue.distanceKm === 'number'
            ? venue.distanceKm
            : params.userLocation
              ? calculateDistanceKm(
                  params.userLocation.latitude,
                  params.userLocation.longitude,
                  venue.latitude,
                  venue.longitude,
                )
              : null;

        return {
          venue,
          xPercent: pos.xPercent,
          yPercent: pos.yPercent,
          computedDistanceKm,
        };
      }),
    [geoVenues, params.userLocation, projectCoord],
  );

  const userPin = useMemo(() => {
    if (!params.userLocation) return null;
    return projectCoord(params.userLocation.latitude, params.userLocation.longitude);
  }, [params.userLocation, projectCoord]);

  const tiles: OsmTileInfo[] = useMemo(() => {
    if (tilesBlocked) return [];
    const maxTile = Math.pow(2, zoom) - 1;
    const startX = Math.max(0, Math.floor(minWX));
    const endX = Math.min(maxTile, Math.floor(minWX + spanX));
    const startY = Math.max(0, Math.floor(minWY));
    const endY = Math.min(maxTile, Math.floor(minWY + spanY));

    const items: OsmTileInfo[] = [];
    for (let tx = startX; tx <= endX; tx++) {
      for (let ty = startY; ty <= endY; ty++) {
        items.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
          leftPercent: ((tx - minWX) / spanX) * 100,
          topPercent: ((ty - minWY) / spanY) * 100,
          widthPercent: (1 / spanX) * 100,
          heightPercent: (1 / spanY) * 100,
        });
      }
    }
    return items;
  }, [minWX, minWY, spanX, spanY, tilesBlocked, zoom]);

  const selectedPin = useMemo(
    () => pins.find((p) => p.venue.id === selectedVenueId) ?? pins[0] ?? null,
    [pins, selectedVenueId],
  );

  const zoomIn = useCallback(() => setZoom((z) => Math.min(MAX_ZOOM, z + 1)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(MIN_ZOOM, z - 1)), []);

  const focusUserLocation = useCallback(() => {
    if (params.userLocation) {
      setCenterOverride({
        latitude: params.userLocation.latitude,
        longitude: params.userLocation.longitude,
      });
      setZoom((z) => Math.max(z, 13));
    }
  }, [params.userLocation]);

  const focusVenue = useCallback((venue: MapVenueItem) => {
    setSelectedVenueId(venue.id);
    if (typeof venue.latitude === 'number' && typeof venue.longitude === 'number') {
      setCenterOverride({ latitude: venue.latitude, longitude: venue.longitude });
    }
  }, []);

  const resetCenter = useCallback(() => {
    setCenterOverride(null);
    setZoom(geoVenues.length === 1 ? 15 : 12);
  }, [geoVenues.length]);

  return {
    zoom,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    pins,
    geoVenuesCount: geoVenues.length,
    totalVenuesCount: params.venues.length,
    userPin,
    tiles,
    tilesBlocked,
    markTilesUnavailable: () => setTilesBlocked(true),
    selectedPin,
    selectVenue: focusVenue,
    zoomIn,
    zoomOut,
    focusUserLocation,
    resetCenter,
  };
}
