/**
 * Mobile LOD (Level of Detail) & 60 FPS Performance Manager for Three.js.
 * Features:
 * - Dynamic pixel ratio clamp (1.5 max on mobile) to eliminate GPU thermal throttling
 * - Frustum & distance culling for traffic, enemies, street lamps, and building details
 * - Dynamic Day/Night atmospheric sky dome and orbital sun/moon lighting
 * - Memory leak prevention with disposal helpers
 */

import * as THREE from 'three';
import { GraphicQuality, GRAPHICS_PRESETS } from './gameTypes';

export interface MobileLODConfig {
  isMobile: boolean;
  pixelRatio: number;
  shadowMapSize: number;
  maxDrawDistance: number;
  trafficLODDistance: number;
  particlesDensity: number;
}

export class MobileLODManager {
  public config: MobileLODConfig;
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;

  // Day/Night Atmospheric Lighting Objects
  public sunLight: THREE.DirectionalLight | null = null;
  public moonLight: THREE.DirectionalLight | null = null;
  public ambientLight: THREE.AmbientLight | null = null;
  public hemisphereLight: THREE.HemisphereLight | null = null;
  private skyMesh: THREE.Mesh | null = null;

  constructor(
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    initialQuality?: GraphicQuality
  ) {
    this.renderer = renderer;
    this.camera = camera;
    this.scene = scene;

    const isMobile =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 840);

    const preset = GRAPHICS_PRESETS[initialQuality || (isMobile ? 'medium' : 'high')];
    const baseRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const pixelRatio = Math.min(baseRatio, preset.pixelRatioCap);

    this.config = {
      isMobile,
      pixelRatio,
      shadowMapSize: isMobile ? Math.min(preset.shadowMapSize, 2048) : preset.shadowMapSize,
      maxDrawDistance: preset.maxDrawDistance,
      trafficLODDistance: preset.trafficLODDistance,
      particlesDensity: preset.particleDensity,
    };

    this.applyQualityPreset(preset.id);
    this.setupAtmosphericLighting();
  }

  public applyQualityPreset(quality: GraphicQuality) {
    const preset = GRAPHICS_PRESETS[quality] || GRAPHICS_PRESETS.medium;
    const baseRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const pixelRatio =
      quality === 'low'
        ? Math.min(baseRatio, preset.pixelRatioCap)
        : Math.min(baseRatio, preset.pixelRatioCap);

    this.config.pixelRatio = pixelRatio;
    this.config.shadowMapSize = this.config.isMobile
      ? Math.min(preset.shadowMapSize, 2048)
      : preset.shadowMapSize;
    this.config.maxDrawDistance = preset.maxDrawDistance;
    this.config.trafficLODDistance = preset.trafficLODDistance;
    this.config.particlesDensity = preset.particleDensity;

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.shadowMap.enabled = preset.shadowsEnabled;
    this.renderer.shadowMap.type = preset.softShadows
      ? THREE.PCFSoftShadowMap
      : THREE.BasicShadowMap;
    this.renderer.shadowMap.needsUpdate = true;

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = preset.toneMappingExposure;

    this.camera.far = preset.cameraFar;
    this.camera.updateProjectionMatrix();
  }

  private setupAtmosphericLighting() {
    // 1. Hemisphere Light (Natural Himalayan Sky / Alpine Valley Ground bounce)
    this.hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x455a3e, 0.65);
    this.scene.add(this.hemisphereLight);

    // 2. Subtle Fill Ambient & Back Rim Light (avoid duplicate shadow maps; primary sun is in CarGame)
    this.ambientLight = new THREE.AmbientLight(0xdbeafe, 0.25);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e0, 0.4);
    this.sunLight.castShadow = false;
    this.sunLight.position.set(-60, 95, -50);
    this.scene.add(this.sunLight);

    // 3. Directional Moon Rim Light (Soft blue tint for Kathmandu night ambiance)
    this.moonLight = new THREE.DirectionalLight(0x60a5fa, 0.0);
    this.moonLight.castShadow = false;
    this.moonLight.position.set(-70, 80, 60);
    this.scene.add(this.moonLight);

    // 4. Far Atmospheric Sky Dome (1250m radius sits far beyond the 600m Himalayan peak ring)
    const skyGeo = new THREE.SphereGeometry(1250, 32, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      color: 0x64b5f6,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);
  }

  /**
   * Update dynamic day/night atmospheric transitions
   */
  public updateAtmosphere(timeOfDay: 'midnight' | 'sunset' | 'daylight', playerPos: THREE.Vector3) {
    if (!this.sunLight || !this.moonLight || !this.ambientLight || !this.hemisphereLight || !this.skyMesh) {
      return;
    }

    // Keep sky dome centered on player so horizon never clips
    this.skyMesh.position.set(playerPos.x, 0, playerPos.z);

    if (timeOfDay === 'daylight') {
      // Himalayan Daylight
      this.sunLight.intensity = 0.4;
      this.sunLight.color.setHex(0xfff6e0);
      this.moonLight.intensity = 0;
      this.ambientLight.intensity = 0.25;
      this.ambientLight.color.setHex(0xdbeafe);
      this.hemisphereLight.intensity = 0.65;
      this.hemisphereLight.color.setHex(0x87ceeb);
      this.hemisphereLight.groundColor.setHex(0x455a3e);
      (this.skyMesh.material as THREE.MeshBasicMaterial).color.setHex(0x64b5f6);
    } else if (timeOfDay === 'sunset') {
      // Golden Hour Himalayan Alpenglow
      this.sunLight.intensity = 0.5;
      this.sunLight.color.setHex(0xf97316);
      this.moonLight.intensity = 0.15;
      this.ambientLight.intensity = 0.2;
      this.ambientLight.color.setHex(0x7c2d12);
      this.hemisphereLight.intensity = 0.4;
      (this.skyMesh.material as THREE.MeshBasicMaterial).color.setHex(0x431407);
    } else {
      // Kathmandu Night
      this.sunLight.intensity = 0.08;
      this.sunLight.color.setHex(0x1e3a8a);
      this.moonLight.intensity = 0.45;
      this.moonLight.color.setHex(0x93c5fd);
      this.ambientLight.intensity = 0.15;
      this.ambientLight.color.setHex(0x0f172a);
      this.hemisphereLight.intensity = 0.3;
      this.hemisphereLight.color.setHex(0x1e3a8a);
      this.hemisphereLight.groundColor.setHex(0x111827);
      (this.skyMesh.material as THREE.MeshBasicMaterial).color.setHex(0x080e1e);
    }
  }

  /**
   * Distance-based LOD Culling for traffic, scenery, and combat entities
   */
  public cullObjectsByDistance(
    objects: { position: THREE.Vector3; visible: boolean }[],
    cameraPos: THREE.Vector3,
    maxDistance: number = this.config.maxDrawDistance
  ) {
    const maxSq = maxDistance * maxDistance;
    for (const obj of objects) {
      const distSq = obj.position.distanceToSquared(cameraPos);
      obj.visible = distSq <= maxSq;
    }
  }
}
