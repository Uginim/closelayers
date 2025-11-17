/**
 * Drag and pan interaction
 */
import type { Coordinate } from '../types';

export type DragPanCallback = (dx: number, dy: number) => void;

export class DragPan {
  private isDragging: boolean = false;
  private startPoint: Coordinate | null = null;
  private onDrag: DragPanCallback;

  constructor(onDrag: DragPanCallback) {
    this.onDrag = onDrag;
  }

  /**
   * Handle mouse down event
   */
  handleMouseDown(event: MouseEvent): void {
    if (event.button === 0) { // Left button only
      this.isDragging = true;
      this.startPoint = [event.clientX, event.clientY];
    }
  }

  /**
   * Handle mouse move event
   */
  handleMouseMove(event: MouseEvent): void {
    if (this.isDragging && this.startPoint) {
      const currentPoint: Coordinate = [event.clientX, event.clientY];
      const dx = currentPoint[0] - this.startPoint[0];
      const dy = currentPoint[1] - this.startPoint[1];

      this.onDrag(dx, dy);
      this.startPoint = currentPoint;
    }
  }

  /**
   * Handle mouse up event
   */
  handleMouseUp(): void {
    this.isDragging = false;
    this.startPoint = null;
  }

  /**
   * Handle mouse out event (stop dragging when leaving canvas)
   */
  handleMouseOut(): void {
    this.isDragging = false;
    this.startPoint = null;
  }
}
