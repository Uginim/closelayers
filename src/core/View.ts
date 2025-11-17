/**
 * View class manages the center, zoom level, and extent of the map
 */
import type { LatLon, ViewConfig, Extent } from '../types';
import webMercator from '../projection/WebMercator';

const DEFAULT_ZOOM = 12;
const DEFAULT_MIN_ZOOM = 0;
const DEFAULT_MAX_ZOOM = 19;
const DEFAULT_CENTER: LatLon = { lat: 37.5529, lon: 127.0140 }; // Seoul

export class View {
  private _zoom: number;
  private _minZoom: number;
  private _maxZoom: number;
  private _center: LatLon;

  constructor(config: ViewConfig = {}) {
    this._zoom = config.zoom ?? DEFAULT_ZOOM;
    this._minZoom = config.minZoom ?? DEFAULT_MIN_ZOOM;
    this._maxZoom = config.maxZoom ?? DEFAULT_MAX_ZOOM;
    this._center = config.center ?? DEFAULT_CENTER;
  }

  /**
   * Get current zoom level
   */
  getZoom(): number {
    return this._zoom;
  }

  /**
   * Set zoom level
   */
  setZoom(zoom: number): void {
    if (zoom && !Number.isNaN(zoom)) {
      this._zoom = Math.max(this._minZoom, Math.min(this._maxZoom, zoom));
    }
  }

  /**
   * Get current center coordinates
   */
  getCenter(): LatLon {
    return { ...this._center };
  }

  /**
   * Set center coordinates
   */
  setCenter(center: LatLon): void {
    this._center = { ...center };
  }

  /**
   * Get view extent in pixel coordinates for given canvas size
   */
  getExtent(width: number, height: number): Extent {
    const { x: centerX, y: centerY } = webMercator.latLonToXY(
      this._zoom,
      this._center.lat,
      this._center.lon
    );

    const startX = Math.floor(centerX - width / 2);
    const startY = Math.floor(centerY - height / 2);

    return [startX, startY, startX + width, startY + height];
  }

  /**
   * Update center based on pixel offset (for dragging)
   */
  moveByPixels(dx: number, dy: number): void {
    const { x: centerX, y: centerY } = webMercator.latLonToXY(
      this._zoom,
      this._center.lat,
      this._center.lon
    );

    const newCenter = webMercator.xyToLatLon(
      this._zoom,
      centerX - dx,
      centerY - dy
    );

    this._center = newCenter;
  }
}
