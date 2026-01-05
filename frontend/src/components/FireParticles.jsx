// components/FireParticles.js
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function FireParticles({ position = [0, -8, 0] }) {
  const meshRef = useRef()
  const count = 1000

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8
      positions[i * 3 + 1] = Math.random() * 20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: new THREE.Color('red'),
      size: 4,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    })

    return { geometry, material }
  }, [])

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001
    }
  })

  return (
    <points
      ref={meshRef}
      geometry={particles.geometry}
      material={particles.material}
      position={position}
    />
  )
}
