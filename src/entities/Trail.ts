import * as THREE from 'three'
import { TRAIL_POINT_INTERVAL, TRAIL_MAX_LENGTH, TRAIL_RADIUS } from '../utils/constants'
import { distance } from '../utils/math'

/**
 * Trail segment data
 */
interface TrailSegment {
  position: THREE.Vector3
  timestamp: number
}

/**
 * Player trail that leaves a path behind
 */
export class Trail {
  private segments: TrailSegment[] = []
  private mesh: THREE.Mesh
  private geometry: THREE.BufferGeometry
  private lastPointTime: number = 0
  private maxLength: number = TRAIL_MAX_LENGTH

  constructor() {
    this.geometry = new THREE.BufferGeometry()
    const material = new THREE.LineBasicMaterial({
      color: 0x00ff00,
      linewidth: 2,
      fog: false
    })
    this.mesh = new THREE.Line(this.geometry, material)
  }

  /**
   * Add a point to the trail if enough time has passed
   */
  addPoint(position: THREE.Vector3, currentTime: number): void {
    if (currentTime - this.lastPointTime < TRAIL_POINT_INTERVAL) {
      return
    }

    // Don't add if too close to last point
    if (this.segments.length > 0) {
      const lastPos = this.segments[this.segments.length - 1].position
      if (distance(position, lastPos) < 0.5) {
        return
      }
    }

    this.segments.push({
      position: position.clone(),
      timestamp: currentTime
    })

    this.lastPointTime = currentTime

    // Remove oldest segments if max length exceeded
    if (this.segments.length > this.maxLength) {
      this.segments.shift()
    }

    this.updateGeometry()
  }

  /**
   * Update the trail geometry from segments
   */
  private updateGeometry(): void {
    const positions: number[] = []

    for (const segment of this.segments) {
      positions.push(segment.position.x, segment.position.y, segment.position.z)
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3))
    this.geometry.computeBoundingSphere()
  }

  /**
   * Get all trail segments for collision detection
   */
  getSegments(): TrailSegment[] {
    return this.segments
  }

  /**
   * Get the trail mesh for rendering
   */
  getMesh(): THREE.Mesh {
    return this.mesh
  }

  /**
   * Get current trail length
   */
  getLength(): number {
    return this.segments.length
  }

  /**
   * Reset the trail
   */
  reset(): void {
    this.segments = []
    this.lastPointTime = 0
    this.updateGeometry()
  }

  /**
   * Set max trail length (can grow with kills later)
   */
  setMaxLength(length: number): void {
    this.maxLength = length
  }
}
