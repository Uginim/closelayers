/**
 * CloseLayers - A simple educational OpenLayers clone
 * Main entry point
 */

// Core
export { Map } from './core/Map';
export { View } from './core/View';

// Layers
export { Layer } from './layer/Layer';
export { TileLayer } from './layer/TileLayer';

// Sources
export { Source } from './source/Source';
export { OSMSource } from './source/OSM';

// Projection
export { Projection } from './projection/Projection';
export { WebMercatorProjection } from './projection/WebMercator';

// Renderer
export { CanvasRenderer } from './renderer/CanvasRenderer';

// Interaction
export { DragPan } from './interaction/DragPan';

// Types
export type {
  Extent,
  Coordinate,
  LatLon,
  XY,
  MapConfig,
  ViewConfig,
  TileCoord,
  Size
} from './types';
