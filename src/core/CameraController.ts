import * as THREE from 'three'
import { lerpVector3 } from '../utils/math'
import { CAMERA_DISTANCE, CAMERA_HEIGHT, CAMERA_LERP_SPEED } from '../utils/constants'

/**
 * Third-person camera controller that follows the player
 */
export class CameraController {
  private camera: THREE.PerspectiveCamera
  private targetPosition: THREE.Vector3 = new THREE.Vector3()
  private currentDistance: number = CAMERA_DISTANCE
  private targetDistance: number = CAMERA_DISTANCE

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera
  }

  /**
   * Update camera position to follow player
   * @param playerPosition - Current player position
   * @param playerDirection - Normalized direction vector the player is facing
   * @param deltaTime - Time since last frame
   */
  update(
    playerPosition: THREE.Vector3,
    playerDirection: THREE.Vector3,
    deltaTime: number
  ): void {
    // Calculate desired camera position: behind and above the player
    const backOffset = playerDirection.clone().multiplyScalar(-this.currentDistance)
    const heightOffset = new THREE.Vector3(0, CAMERA_HEIGHT, 0)

    this.targetPosition = playerPosition.clone().add(backOffset).add(heightOffset)

    // Smooth lerp to target position
    this.camera.position.lerp(this.targetPosition, CAMERA_LERP_SPEED)

    // Always look at a point slightly ahead of the player
    const lookTarget = playerPosition.clone().add(playerDirection.clone().multiplyScalar(20))
    this.camera.lookAt(lookTarget)
  }

  /**
   * Adjust camera zoom via scroll wheel
   * @param scrollDelta - Scroll direction (-1 or 1)
   */
  zoom(scrollDelta: number): void {
    this.targetDistance = Math.max(5, Math.min(50, this.targetDistance - scrollDelta * 2))
    this.currentDistance += (this.targetDistance - this.currentDistance) * 0.1
  }

  /**
   * Get the camera instance
   */
  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }
}
