import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'

const SpaceScene = () => {
  const backgroundTexture = useLoader(TextureLoader, '/textures/space.jpg')
  const starTexture = useLoader(TextureLoader, '/textures/star.jpg') // 🌟 별 이미지

  const starCount = 5000
  const starPositions = useMemo(() => {
    const positions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 400
    }
    return positions
  }, [])

  return (
    <>
      {/* 🌌 배경을 사각형으로 변경 */}
      <mesh>
        <boxGeometry args={[800, 800, 800]} /> {/* 가로, 세로, 깊이 조정 */}
        <meshBasicMaterial map={backgroundTexture} side={THREE.BackSide} />
      </mesh>

      {/* ✨ 둥글고 반짝이는 입자형 별 */}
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
          map={starTexture}             // ⭐ 별 이미지 입히기
          transparent
          alphaTest={0.5}               // 이미지 외곽 자르기
          size={1.2}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending} // ✨ Glow 느낌
        />
      </points>
    </>
  )
}

export default SpaceScene
