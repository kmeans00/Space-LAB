import { useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

export default function BoosterFlame({ position = [0, -1.2, 0], size = 1  }) {
    const count = 150
    const meshRef = useRef()
    const texture = useLoader(THREE.TextureLoader, '/textures/fire2.png')

    // 초기 위치/속도 생성
    const particles = useMemo(() => {
        const pos = []
        const vel = []

        for (let i = 0; i < count; i++) {
            pos.push(0, 0, 0)
            vel.push([
                (Math.random() - 0.5) * 0.3,
                Math.random() * 1.2 + 0.5,
                (Math.random() - 0.5) * 0.3
            ])
        }

        return { pos: new Float32Array(pos), vel }
    }, [count])

    const positions = useRef(particles.pos)
    const velocities = useRef(particles.vel)

    useFrame(() => {
        const pos = positions.current
        const vel = velocities.current

        for (let i = 0; i < count; i++) {
            let idx = i * 3
            pos[idx] += vel[i][0] * 0.01
            pos[idx + 1] += vel[i][1] * 0.01
            pos[idx + 2] += vel[i][2] * 0.01

            // Y축 일정 이상 올라가면 초기화
            if (pos[idx + 1] > 2) {
                pos[idx] = 0
                pos[idx + 1] = 0
                pos[idx + 2] = 0
            }
        }

        meshRef.current.geometry.attributes.position.needsUpdate = true
    })

    return (
        <points ref={meshRef} position={position}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={positions.current.length / 3}
                    array={positions.current}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                map={texture}
                size={size}       
                transparent
                opacity={0.8}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                color="orange"
            />
        </points>
    )
}