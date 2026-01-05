import { useLoader, useThree, useFrame } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { useEffect, useState, useRef } from 'react'
import * as THREE from 'three'
import RocketSimulation from './RocketSimulation'
import Earth from './Earth'

export default function Skybox({setGraphData, setSimulationStarted, onLoaded}) {
  const rocketStand = useLoader(GLTFLoader, '/textures/RocketLaunch.glb')
  const cloudTexture = useLoader(THREE.TextureLoader, '/textures/cloud.jpg')
  const spaceTexture = useLoader(THREE.TextureLoader, '/textures/space.jpg')

  const [isInOrbit, setIsInOrbit] = useState(false)
  const [cloudOpacity, setCloudOpacity] = useState(1)
  const [spaceOpacity, setSpaceOpacity] = useState(0)
  const [fadeStarted, setFadeStarted] = useState(false)

  const spaceGroupRef = useRef()
  const { camera } = useThree()

  // ✅ 우주 배경: 카메라 따라가며 천천히 회전
  useFrame(() => {
    if (spaceGroupRef.current) {
      spaceGroupRef.current.position.copy(camera.position)
      spaceGroupRef.current.rotation.y += 0.0003 // 회전 추가
    }
  })

  // ✅ 구름과 우주 투명도 동시 애니메이션
  useEffect(() => {
    if (!fadeStarted) return

    const duration = 12000
    const start = performance.now()

    const animate = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)

      setCloudOpacity(1 - progress)
      setSpaceOpacity(progress)

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }, [fadeStarted])

  // ✅ 발사대 clipping 제거
  useEffect(() => {
    rocketStand.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.frustumCulled = false
      }
    })
  }, [rocketStand])

  // ✅ 로딩 완료 후 부모에게 알림
  useEffect(() => {
    if (rocketStand && cloudTexture && spaceTexture) {
      onLoaded?.()  // Optional chaining으로 안전하게 호출
    }
  }, [rocketStand, cloudTexture, spaceTexture])

  return (
      <>
        {/* 🌌 우주 배경: 카메라 위치에서 회전 */}
        <group ref={spaceGroupRef}>
          <mesh>
            <sphereGeometry args={[80000, 64, 64]} />
            <meshBasicMaterial
                map={spaceTexture}
                side={THREE.BackSide}
                transparent
                opacity={spaceOpacity}
            />
          </mesh>
        </group>

        {/* 🌥️ 구름 배경 */}
        <mesh position={[0, 0, 0]} scale={[8000, 8000, 8000]} visible={!isInOrbit}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshBasicMaterial
              map={cloudTexture}
              side={THREE.BackSide}
              transparent
              opacity={cloudOpacity}
          />
        </mesh>


        {/* 🚀 발사대 */}
        <group position={[0, 0, 0]} scale={[25, 25, 25]}>
          <primitive object={rocketStand.scene} />
        </group>

        {/* 🚀 로켓 시뮬레이션 */}
        <RocketSimulation
            setIsInOrbit={setIsInOrbit}
            onSkyFadeStart={() => setFadeStarted(true)}
            setGraphData={setGraphData}
            setSimulationStarted={setSimulationStarted}
        />
      </>
  )
}