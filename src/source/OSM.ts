/**
 * OpenStreetMap tile source
 */
import { Source } from './Source';

export class OSMSource extends Source {
  private readonly urlTemplate: string;

  constructor(urlTemplate?: string) {
    super();
    this.urlTemplate = urlTemplate || 'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png';
  }

  /**
   * Get tile URL for given tile coordinates
   */
  getTileUrl(z: number, x: number, y: number): string {
    return this.urlTemplate
      .replace('{z}', z.toString())
      .replace('{x}', x.toString())
      .replace('{y}', y.toString());
  }
}
