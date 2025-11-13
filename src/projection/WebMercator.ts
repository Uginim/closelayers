/**
 * Web Mercator Projection (EPSG:3857)
 * Used by most online map services like Google Maps, OpenStreetMap, etc.
 */
import { Projection } from './Projection';
import type { LatLon, XY } from '../types';

export class WebMercatorProjection extends Projection {
  /**
   * Convert latitude/longitude to pixel coordinates at given zoom level
   * @param zoom - Zoom level
   * @param lat - Latitude in degrees
   * @param lon - Longitude in degrees
   * @returns Pixel coordinates {x, y}
   */
  latLonToXY(zoom: number, lat: number, lon: number): XY {
    const λ = (lon / 180) * Math.PI;
    const φ = (lat / 180) * Math.PI;

    const x = Math.floor(
      (256 / (2 * Math.PI)) * Math.pow(2, zoom) * (λ + Math.PI)
    );
    const y = Math.floor(
      (256 / (2 * Math.PI)) *
      Math.pow(2, zoom) *
      (Math.PI - Math.log(Math.tan(Math.PI / 4 + φ / 2)))
    );

    return { x, y };
  }

  /**
   * Convert pixel coordinates to latitude/longitude at given zoom level
   * @param zoom - Zoom level
   * @param x - X pixel coordinate
   * @param y - Y pixel coordinate
   * @returns Lat/lon coordinates {lat, lon}
   */
  xyToLatLon(zoom: number, x: number, y: number): LatLon {
    const λ = (x / 256) * (2 * Math.PI) / Math.pow(2, zoom) - Math.PI;
    const φ = 2 * Math.atan(
      Math.pow(Math.E, Math.PI - (y / 256) * (2 * Math.PI) / Math.pow(2, zoom))
    ) - Math.PI / 2;

    const lat = (φ * 180) / Math.PI;
    const lon = (λ * 180) / Math.PI;

    return { lat, lon };
  }
}

// Default export
export default new WebMercatorProjection();
