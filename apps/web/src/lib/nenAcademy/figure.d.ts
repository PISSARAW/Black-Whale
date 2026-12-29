import type { Group, PerspectiveCamera, MeshBasicMaterial } from 'three'
export type Subject = { id: string; pose: string }
export function portrait(scene: Group, camera: PerspectiveCamera, subject: Subject): void
export function glow(color: number, opacity: number): MeshBasicMaterial
