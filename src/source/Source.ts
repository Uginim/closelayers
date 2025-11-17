/**
 * Abstract Source class for tile sources
 */
export abstract class Source {
  abstract getTileUrl(z: number, x: number, y: number): string;
}
