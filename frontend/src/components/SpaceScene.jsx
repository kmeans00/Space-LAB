import { useMemo, useRef } from 'react'
import { useLoader, useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'

const SpaceScene = () => {
  const backgroundTexture = useLoader(TextureLoader, '/textures/space.jpg')
  const starTexture = useLoader(TextureLoader, '/textures/star.jpg')

  const groupRef = useRef()
  const { camera } = useThree()

  // ✅ 회전 효과 적용
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position)
      groupRef.current.rotation.y += 0.0003
    }
  })

  const starCount = 500
  const starPositions = useMemo(() => {
    const positions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 400
    }
    return positions
  }, [])

  return (
    <group ref={groupRef}>
      {/* 🌌 회전하는 박스 우주 배경 */}
      <mesh>
        <boxGeometry args={[800, 800, 800]} />
        <meshBasicMaterial map={backgroundTexture} side={THREE.BackSide} />
      </mesh>

      {/* ✨ 별 입자 */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={starPositions}
            count={starCount}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={starTexture}
          transparent
          alphaTest={0.5}
          size={1.2}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

export default SpaceScene
