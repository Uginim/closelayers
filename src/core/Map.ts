/**
 * Main Map class - the core of CloseLayers
 */
import { View } from './View';
import { CanvasRenderer } from '../renderer/CanvasRenderer';
import { DragPan } from '../interaction/DragPan';
import { TileLayer } from '../layer/TileLayer';
import type { MapConfig, Extent } from '../types';

export class Map {
  private target: HTMLElement;
  private canvas: HTMLCanvasElement;
  private view: View;
  private renderer: CanvasRenderer;
  private layers: TileLayer[] = [];
  private dragPan: DragPan;
  private currentExtent: Extent | null = null;

  constructor(config: MapConfig) {
    // Get target element
    if (typeof config.target === 'string') {
      const element = document.getElementById(config.target);
      if (!element) {
        throw new Error(`Element with id '${config.target}' not found`);
      }
      this.target = element;
    } else {
      this.target = config.target;
    }

    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.target.clientWidth || 800;
    this.canvas.height = this.target.clientHeight || 600;
    this.canvas.style.outline = '1px solid #ccc';
    this.target.appendChild(this.canvas);

    // Initialize view
    this.view = new View(config.view);

    // Initialize renderer
    this.renderer = new CanvasRenderer(this.canvas);

    // Add layers if provided
    if (config.layers) {
      this.layers = config.layers.filter(layer => layer instanceof TileLayer);
    }

    // Initialize drag interaction
    this.dragPan = new DragPan((dx, dy) => this.handleDrag(dx, dy));

    // Setup event listeners
    this.setupEventListeners();

    // Initial render
    this.render();
  }

  /**
   * Setup mouse event listeners
   */
  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', (e) => this.dragPan.handleMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.dragPan.handleMouseMove(e));
    this.canvas.addEventListener('mouseup', () => this.dragPan.handleMouseUp());
    this.canvas.addEventListener('mouseout', () => this.dragPan.handleMouseOut());
  }

  /**
   * Handle drag movement
   */
  private handleDrag(dx: number, dy: number): void {
    // Move image data for smooth interaction
    this.renderer.moveImageData(dx, dy);

    // Update view center
    this.view.moveByPixels(dx, dy);

    // Update extent
    if (this.currentExtent) {
      this.currentExtent[0] -= dx;
      this.currentExtent[1] -= dy;
      this.currentExtent[2] -= dx;
      this.currentExtent[3] -= dy;
    }

    // Render new tiles
    this.render();
  }

  /**
   * Render the map
   */
  render(): void {
    const size = this.renderer.getSize();
    const extent = this.view.getExtent(size.width, size.height);
    this.currentExtent = extent;

    // Render each tile layer
    for (const layer of this.layers) {
      if (layer.isVisible()) {
        const source = layer.getSource();
        this.renderer.renderTiles(this.view.getZoom(), extent, source);
      }
    }
  }

  /**
   * Get the map view
   */
  getView(): View {
    return this.view;
  }

  /**
   * Add a layer to the map
   */
  addLayer(layer: TileLayer): void {
    this.layers.push(layer);
    this.render();
  }

  /**
   * Remove a layer from the map
   */
  removeLayer(layer: TileLayer): void {
    const index = this.layers.indexOf(layer);
    if (index > -1) {
      this.layers.splice(index, 1);
      this.render();
    }
  }

  /**
   * Get all layers
   */
  getLayers(): TileLayer[] {
    return [...this.layers];
  }

  /**
   * Set zoom level
   */
  setZoom(zoom: number): void {
    this.view.setZoom(zoom);
    this.renderer.clear();
    this.render();
  }

  /**
   * Get current zoom level
   */
  getZoom(): number {
    return this.view.getZoom();
  }
}
