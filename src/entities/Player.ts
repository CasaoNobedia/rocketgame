import * as THREE from 'three'
import { Input } from '../core/Input'
import { Trail } from './Trail'
import {
  PLAYER_SPEED,
  PLAYER_BOOST_SPEED,
  PLAYER_BOOST_COOLDOWN,
  PLAYER_STRAFE_SPEED,
  PLAYER_ROTATION_SPEED,
  PLAYER_SIZE,
  WORLD_BOUNDARY,
  COLLISION_DISTANCE
} from '../utils/constants'
import { clamp, distance } from '../utils/math'

/**
 * Player spaceship entity
 */
export class Player {
  private position: THREE.Vector3 = new THREE.Vector3(0, 0, 0)
  private direction: THREE.Vector3 = new THREE.Vector3(0, 0, 1)
  private velocity: THREE.Vector3 = new THREE.Vector3()
  private yaw: number = 0
  private pitch: number = 0
  private mesh: THREE.Mesh
  private trail: Trail
  private input: Input
  private isBoosting: boolean = false
  private lastBoostTime: number = 0
  private isAlive: boolean = true

  constructor(input: Input) {
    this.input = input
    this.trail = new Trail()
    this.mesh = this.createMesh()
  }

  /**
   * Create a simple spaceship mesh
   */
  private createMesh(): THREE.Mesh {
    const geometry = new THREE.ConeGeometry(PLAYER_SIZE * 0.5, PLAYER_SIZE * 2, 8)
    const material = new THREE.MeshPhongMaterial({
      color: 0x00ff00,
      emissive: 0x00aa00,
      shininess: 100
    })
    return new THREE.Mesh(geometry, material)
  }

  /**
   * Update player state
   */
  update(deltaTime: number, currentTime: number): void {
    if (!this.isAlive) return

    this.handleInput(deltaTime, currentTime)
    this.updatePosition(deltaTime)
    this.updateMeshTransform()
    this.trail.addPoint(this.position, currentTime)
    this.checkSelfCollision()
    this.checkBoundaries()
  }

  /**
   * Handle keyboard and mouse input
   */
  private handleInput(deltaTime: number, currentTime: number): void {
    const mouseDelta = this.input.getMouseDelta()
    this.yaw -= mouseDelta.x * PLAYER_ROTATION_SPEED * deltaTime * 0.01
    this.pitch -= mouseDelta.y * PLAYER_ROTATION_SPEED * deltaTime * 0.01
    this.pitch = clamp(this.pitch, -Math.PI / 2, Math.PI / 2)

    this.updateDirection()

    const moveForward = this.input.isKeyPressed('w') ? 1 : 0
    const moveBackward = this.input.isKeyPressed('s') ? 1 : 0
    const moveLeft = this.input.isKeyPressed('a') ? 1 : 0
    const moveRight = this.input.isKeyPressed('d') ? 1 : 0

    const wantBoost = this.input.isKeyPressed('shift')
    if (wantBoost && !this.isBoosting && currentTime - this.lastBoostTime > PLAYER_BOOST_COOLDOWN) {
      this.isBoosting = true
      this.lastBoostTime = currentTime
      setTimeout(() => {
        this.isBoosting = false
      }, 500)
    }

    const right = new THREE.Vector3()
      .crossVectors(this.direction, new THREE.Vector3(0, 1, 0))
      .normalize()
    const up = new THREE.Vector3(0, 1, 0)

    this.velocity = this.direction.clone().multiplyScalar(PLAYER_SPEED)

    if (this.isBoosting) {
      this.velocity.multiplyScalar(PLAYER_BOOST_SPEED / PLAYER_SPEED)
    }

    const strafeVelocity = new THREE.Vector3()
    strafeVelocity.addScaledVector(right, (moveRight - moveLeft) * PLAYER_STRAFE_SPEED)
    strafeVelocity.addScaledVector(up, (moveForward - moveBackward) * PLAYER_STRAFE_SPEED)

    this.velocity.add(strafeVelocity)
  }

  /**
   * Update direction vector based on yaw and pitch
   */
  private updateDirection(): void {
    this.direction.x = Math.sin(this.yaw) * Math.cos(this.pitch)
    this.direction.y = Math.sin(this.pitch)
    this.direction.z = Math.cos(this.yaw) * Math.cos(this.pitch)
    this.direction.normalize()
  }

  /**
   * Update position based on velocity
   */
  private updatePosition(deltaTime: number): void {
    this.position.addScaledVector(this.velocity, deltaTime)
  }

  /**
   * Update mesh transform to match position and rotation
   */
  private updateMeshTransform(): void {
    this.mesh.position.copy(this.position)

    const quaternion = new THREE.Quaternion()
    quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.direction)
    this.mesh.quaternion.copy(quaternion)
  }

  /**
   * Check collision with own trail
   */
  private checkSelfCollision(): void {
    const segments = this.trail.getSegments()

    const skipRecent = Math.max(0, segments.length - 10)

    for (let i = 0; i < skipRecent; i++) {
      const segment = segments[i]
      const dist = distance(this.position, segment.position)

      if (dist < COLLISION_DISTANCE) {
        this.crash()
        return
      }
    }
  }

  /**
   * Check if player is out of bounds
   */
  private checkBoundaries(): void {
    const boundary = WORLD_BOUNDARY
    const pushBack = 5

    if (this.position.x > boundary) {
      this.position.x = boundary - pushBack
    } else if (this.position.x < -boundary) {
      this.position.x = -boundary + pushBack
    }

    if (this.position.z > boundary) {
      this.position.z = boundary - pushBack
    } else if (this.position.z < -boundary) {
      this.position.z = -boundary + pushBack
    }

    if (this.position.y > boundary) {
      this.position.y = boundary - pushBack
    } else if (this.position.y < -boundary) {
      this.position.y = -boundary + pushBack
    }
  }

  /**
   * Handle crash
   */
  private crash(): void {
    this.isAlive = false
  }

  /**
   * Reset player state
   */
  reset(): void {
    this.position = new THREE.Vector3(0, 0, 0)
    this.direction = new THREE.Vector3(0, 0, 1)
    this.velocity = new THREE.Vector3()
    this.yaw = 0
    this.pitch = 0
    this.isBoosting = false
    this.isAlive = true
    this.trail.reset()
    this.updateMeshTransform()
  }

  getPosition(): THREE.Vector3 {
    return this.position.clone()
  }

  getDirection(): THREE.Vector3 {
    return this.direction.clone()
  }

  getMesh(): THREE.Mesh {
    return this.mesh
  }

  getTrail(): Trail {
    return this.trail
  }

  isGameOver(): boolean {
    return !this.isAlive
  }
}
