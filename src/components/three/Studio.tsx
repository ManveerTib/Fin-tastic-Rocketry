import { Environment, Lightformer } from '@react-three/drei';

/**
 * Procedural studio lighting: large soft key, cool fill, hard rim and a floor bounce, all built
 * from Lightformers baked once into a PMREM environment map. No HDR file, no network request.
 */
export function Studio({ intensity = 1.15 }: { intensity?: number }) {
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={['#0f2038']} />
        {/* key: big overhead-left softbox */}
        <Lightformer form="rect" intensity={3.2} position={[-6, 6, 7]} scale={[12, 7, 1]} color="#ffffff" target={[0, 0, 0]} />
        {/* fill: cooler, lower, right */}
        <Lightformer form="rect" intensity={1.3} position={[8, 0, 5]} scale={[7, 9, 1]} color="#cdd8ff" target={[0, 0, 0]} />
        {/* rim: thin strips behind for edge definition */}
        <Lightformer form="rect" intensity={4.5} position={[0, 5, -9]} scale={[16, 1.4, 1]} color="#ffffff" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} position={[-9, -2, -5]} scale={[1.4, 9, 1]} color="#ffe8d6" target={[0, 0, 0]} />
        {/* top & floor bounce */}
        <Lightformer form="rect" intensity={1.6} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 14, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.5} position={[0, -9, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[18, 10, 1]} color="#8f97a8" />
      </Environment>
      <directionalLight position={[-6, 9, 8]} intensity={0.9} color="#ffffff" />
      <directionalLight position={[7, -3, 4]} intensity={0.25} color="#b8c6ff" />
    </>
  );
}
