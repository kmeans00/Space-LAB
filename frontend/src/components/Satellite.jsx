import { useRef, useEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

export default function Satellite({ center = [27, -2, 0], radius = 6, speed = 1.5, onLoaded }) {
    const satelliteRef = useRef()
    const model = useLoader(GLTFLoader, '/textures/rocket2.glb')

    // 로딩 완료 시 콜백 호출
    useEffect(() => {
        if (onLoaded) onLoaded()
    }, [onLoaded])

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() * speed

        // XZ 평면 원형 공전
        const x = center[0] + Math.cos(t) * radius
        const y = center[1]
        const z = center[2] + Math.sin(t) * radius

        if (satelliteRef.current) {
            satelliteRef.current.position.set(x, y, z)
            satelliteRef.current.lookAt(...center)
        }
    })

    return (
        <>
            <ambientLight intensity={1.5} />
            <directionalLight position={[30, 30, 30]} intensity={1.2} />
            <primitive
                ref={satelliteRef}
                object={model.scene}
                scale={0.5}
            />
        </>
    )
}