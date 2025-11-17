/**
 * Abstract Layer class
 */
export abstract class Layer {
  private visible: boolean = true;
  private opacity: number = 1.0;

  /**
   * Check if layer is visible
   */
  isVisible(): boolean {
    return this.visible;
  }

  /**
   * Set layer visibility
   */
  setVisible(visible: boolean): void {
    this.visible = visible;
  }

  /**
   * Get layer opacity
   */
  getOpacity(): number {
    return this.opacity;
  }

  /**
   * Set layer opacity (0-1)
   */
  setOpacity(opacity: number): void {
    this.opacity = Math.max(0, Math.min(1, opacity));
  }
}
