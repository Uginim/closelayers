/**
 * Abstract Projection class
 */
import type { LatLon, XY } from '../types';

export abstract class Projection {
  abstract latLonToXY(zoom: number, lat: number, lon: number): XY;
  abstract xyToLatLon(zoom: number, x: number, y: number): LatLon;
}
