import { useRef, useMemo } from 'react'
import { useLoader, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export default function Rocket({ initialPosition, onPositionChange }) {
  const rocketRef = useRef()
  const { scene } = useGLTF('/textures/rocket2.glb')
  const angle = useRef(0)

  const radius = initialPosition.length()
  const inclination = THREE.MathUtils.degToRad(-10)       // 경사도 조절
  const rotationZ = THREE.MathUtils.degToRad(12)          // Z축으로 회전 (왼쪽으로 휘는 효과)
  const rotationMatrix = new THREE.Matrix4().makeRotationZ(rotationZ)

  // ✅ 궤도 선 생성
  const orbitLine = useMemo(() => {
    const segments = 360
    const points = []

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      const x = Math.cos(theta) * radius
      const y = Math.sin(theta) * radius * Math.sin(inclination)
      const z = Math.sin(theta) * radius * Math.cos(inclination)

      const p = new THREE.Vector3(x, y, z).applyMatrix4(rotationMatrix)
      points.push(p)
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    const material = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
    })

    return <line geometry={geometry} material={material} />
  }, [radius, inclination, rotationZ])

  // ✅ 위성 위치 실시간 이동
  useFrame(() => {
    angle.current += 0.003

    const x = Math.cos(angle.current) * radius
    const y = Math.sin(angle.current) * radius * Math.sin(inclination)
    const z = Math.sin(angle.current) * radius * Math.cos(inclination)

    const pos = new THREE.Vector3(x, y, z).applyMatrix4(rotationMatrix)
    rocketRef.current.position.copy(pos)
    rocketRef.current.lookAt(0, 0, 0)

    if (onPositionChange) {
      onPositionChange(pos)
    }
  })

  return (
    <>
      {orbitLine}
      <group ref={rocketRef}>
        <primitive object={scene} scale={0.3} />
      </group>
    </>
  )
}
