declare module 'three/addons/libs/meshopt_simplifier.module.js' {
  export const MeshoptSimplifier: { supported: boolean; ready: Promise<void>; simplify(i: Uint32Array, p: Float32Array, stride: number, target: number, error: number, flags?: string[]): [Uint32Array, number]; simplifySloppy(i: Uint32Array, p: Float32Array, stride: number, lock: null, target: number, error: number): [Uint32Array, number] };
}
