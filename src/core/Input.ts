/**
 * Input handler for keyboard and mouse input
 */
export class Input {
  private keys: Map<string, boolean> = new Map()
  private mouseX: number = 0
  private mouseY: number = 0
  private mouseDeltaX: number = 0
  private mouseDeltaY: number = 0
  private scrollDelta: number = 0

  constructor() {
    this.setupListeners()
  }

  private setupListeners(): void {
    // Keyboard
    window.addEventListener('keydown', (e) => {
      this.keys.set(e.key.toLowerCase(), true)
    })

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.key.toLowerCase(), false)
    })

    // Mouse movement
    window.addEventListener('mousemove', (e) => {
      this.mouseDeltaX = e.movementX
      this.mouseDeltaY = e.movementY
      this.mouseX = e.clientX
      this.mouseY = e.clientY
    })

    // Mouse wheel
    window.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.scrollDelta = e.deltaY > 0 ? 1 : -1
    }, { passive: false })

    // Lock pointer on click
    document.addEventListener('click', () => {
      document.body.requestPointerLock?.()
    })
  }

  /**
   * Check if a key is pressed
   */
  isKeyPressed(key: string): boolean {
    return this.keys.get(key.toLowerCase()) ?? false
  }

  /**
   * Get mouse delta movement
   */
  getMouseDelta(): { x: number; y: number } {
    const delta = { x: this.mouseDeltaX, y: this.mouseDeltaY }
    this.mouseDeltaX = 0
    this.mouseDeltaY = 0
    return delta
  }

  /**
   * Get scroll delta and reset
   */
  getScrollDelta(): number {
    const delta = this.scrollDelta
    this.scrollDelta = 0
    return delta
  }

  /**
   * Get current mouse position
   */
  getMousePosition(): { x: number; y: number } {
    return { x: this.mouseX, y: this.mouseY }
  }
}
