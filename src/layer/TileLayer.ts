/**
 * Tile Layer for rendering tiled map sources
 */
import { Layer } from './Layer';
import type { Source } from '../source/Source';

export interface TileLayerConfig {
  source: Source;
}

export class TileLayer extends Layer {
  private source: Source;

  constructor(config: TileLayerConfig) {
    super();
    this.source = config.source;
  }

  /**
   * Get the tile source
   */
  getSource(): Source {
    return this.source;
  }

  /**
   * Set the tile source
   */
  setSource(source: Source): void {
    this.source = source;
  }
}
