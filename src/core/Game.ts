import * as THREE from 'three'
import { Input } from './Input'
import { CameraController } from './CameraController'
import { Player } from '../entities/Player'
import { WORLD_SIZE } from '../utils/constants'

/**
 * Main game loop and scene management
 */
export class Game {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private input: Input
  private cameraController: CameraController
  private player: Player
  private isRunning: boolean = true
  private isPaused: boolean = false
  private lastFrameTime: number = 0
  private frameCount: number = 0
  private fps: number = 60

  constructor() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x000011)
    this.scene.fog = new THREE.Fog(0x000011, WORLD_SIZE * 1.5, WORLD_SIZE * 2)

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    )

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.shadowMap.enabled = true
    document.body.appendChild(this.renderer.domElement)

    this.input = new Input()
    this.cameraController = new CameraController(this.camera)
    this.player = new Player(this.input)

    this.setupScene()
    this.setupEventListeners()
  }

  /**
   * Setup scene lighting and environment
   */
  private setupScene(): void {
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    this.scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(100, 100, 100)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    this.scene.add(directionalLight)

    // Add player to scene
    this.scene.add(this.player.getMesh())
    this.scene.add(this.player.getTrail().getMesh())

    // Grid helper for orientation
    const gridHelper = new THREE.GridHelper(WORLD_SIZE, 50, 0x004400, 0x001100)
    gridHelper.position.y = -50
    this.scene.add(gridHelper)
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    window.addEventListener('resize', () => this.onWindowResize())
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase()
      if (key === 'r') {
        this.reset()
      }
      if (key === 'escape') {
        this.togglePause()
      }
    })

    const resumeBtn = document.getElementById('resumeBtn')
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => this.togglePause())
    }
  }

  /**
   * Handle window resize
   */
  private onWindowResize(): void {
    const width = window.innerWidth
    const height = window.innerHeight
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  /**
   * Main game loop
   */
  public start(): void {
    const gameLoop = (currentTime: number) => {
      if (this.lastFrameTime === 0) {
        this.lastFrameTime = currentTime
      }

      const deltaTime = (currentTime - this.lastFrameTime) / 1000
      this.lastFrameTime = currentTime

      this.update(deltaTime, currentTime)
      this.render()

      // FPS counter
      this.frameCount++
      if (this.frameCount % 30 === 0) {
        this.fps = Math.round(1 / deltaTime)
      }

      requestAnimationFrame(gameLoop)
    }

    requestAnimationFrame(gameLoop)
  }

  /**
   * Update game state
   */
  private update(deltaTime: number, currentTime: number): void {
    if (!this.isRunning || this.isPaused) return

    // Update player
    this.player.update(deltaTime, currentTime)

    // Update camera
    this.cameraController.update(
      this.player.getPosition(),
      this.player.getDirection(),
      deltaTime
    )

    // Handle camera zoom
    const scrollDelta = this.input.getScrollDelta()
    if (scrollDelta !== 0) {
      this.cameraController.zoom(scrollDelta)
    }

    // Check game over
    if (this.player.isGameOver()) {
      this.gameOver()
    }

    // Update HUD
    this.updateHUD()
  }

  /**
   * Render the scene
   */
  private render(): void {
    this.renderer.render(this.scene, this.camera)
  }

  /**
   * Update HUD display
   */
  private updateHUD(): void {
    const trailLengthEl = document.getElementById('trailLength')
    const fpsEl = document.getElementById('fps')

    if (trailLengthEl) {
      trailLengthEl.textContent = this.player.getTrail().getLength().toString()
    }

    if (fpsEl) {
      fpsEl.textContent = this.fps.toString()
    }
  }

  /**
   * Handle game over
   */
  private gameOver(): void {
    this.isRunning = false
    const gameOverEl = document.getElementById('gameOver')
    if (gameOverEl) {
      gameOverEl.style.display = 'block'
    }
  }

  /**
   * Reset game
   */
  private reset(): void {
    this.isRunning = true
    this.isPaused = false
    this.player.reset()
    const gameOverEl = document.getElementById('gameOver')
    if (gameOverEl) {
      gameOverEl.style.display = 'none'
    }
    const pauseMenuEl = document.getElementById('pauseMenu')
    if (pauseMenuEl) {
      pauseMenuEl.style.display = 'none'
    }
  }

  /**
   * Toggle pause state
   */
  private togglePause(): void {
    if (!this.isRunning) return

    this.isPaused = !this.isPaused
    const pauseMenuEl = document.getElementById('pauseMenu')
    if (pauseMenuEl) {
      pauseMenuEl.style.display = this.isPaused ? 'block' : 'none'
    }
  }
}
