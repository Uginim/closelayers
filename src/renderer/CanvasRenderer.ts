/**
 * Canvas-based renderer for tiles
 */
import type { Extent } from '../types';
import type { Source } from '../source/Source';

export class CanvasRenderer {
  private context: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private loadedTiles: Set<string> = new Set();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D context');
    }
    this.context = ctx;
  }

  /**
   * Clear the canvas
   */
  clear(): void {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Render tiles within the given extent
   */
  renderTiles(zoom: number, extent: Extent, source: Source): void {
    const [minX, minY, maxX, maxY] = extent;

    const startTileX = Math.floor(minX / 256);
    const startTileY = Math.floor(minY / 256);
    const endTileX = Math.ceil(maxX / 256);
    const endTileY = Math.ceil(maxY / 256);

    for (let y = startTileY; y < endTileY; y++) {
      for (let x = startTileX; x < endTileX; x++) {
        this.loadTile(zoom, x, y, minX, minY, source);
      }
    }
  }

  /**
   * Load and draw a single tile
   */
  private loadTile(
    z: number,
    x: number,
    y: number,
    offsetX: number,
    offsetY: number,
    source: Source
  ): void {
    const tileKey = `${z}-${x}-${y}`;

    const url = source.getTileUrl(z, x, y);
    const img = new Image();
    img.crossOrigin = 'Anonymous';

    img.onload = () => {
      const drawX = x * 256 - offsetX;
      const drawY = y * 256 - offsetY;
      this.context.drawImage(img, drawX, drawY, 256, 256);
      this.loadedTiles.add(tileKey);
    };

    img.onerror = () => {
      console.error(`Failed to load tile: ${url}`);
    };

    img.src = url;
  }

  /**
   * Move existing image data by offset (for smooth dragging)
   */
  moveImageData(dx: number, dy: number): void {
    const imageData = this.context.getImageData(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
    this.clear();
    this.context.putImageData(imageData, dx, dy);
  }

  /**
   * Get canvas dimensions
   */
  getSize(): { width: number; height: number } {
    return {
      width: this.canvas.width,
      height: this.canvas.height
    };
  }
}
