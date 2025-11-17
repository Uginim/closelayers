/**
 * Common type definitions for CloseLayers
 */

// [minX, minY, maxX, maxY]
export type Extent = [number, number, number, number];

// [x, y]
export type Coordinate = [number, number];

// Latitude, Longitude
export interface LatLon {
  lat: number;
  lon: number;
}

// X, Y coordinates
export interface XY {
  x: number;
  y: number;
}

// Map configuration
export interface MapConfig {
  target: string | HTMLElement;
  view?: ViewConfig;
  layers?: any[];
}

// View configuration
export interface ViewConfig {
  center?: LatLon;
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
}

// Tile coordinate [z, x, y]
export type TileCoord = [number, number, number];

// Canvas size
export interface Size {
  width: number;
  height: number;
}
