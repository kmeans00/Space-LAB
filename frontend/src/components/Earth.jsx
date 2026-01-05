import { useRef, useEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three'
import * as THREE from 'three'

const Earth = ({ position = [0, 0, 0], onLoaded }) => {
    const planetRef = useRef()
    const earthTexture = useLoader(TextureLoader, '/textures/earth3.jpg')

    // 로딩 완료 시 콜백 호출
    useEffect(() => {
        if (onLoaded) onLoaded()
    }, [onLoaded])

    // 매 프레임마다 자전
    useFrame(() => {
        if (planetRef.current) {
            planetRef.current.rotation.y += 0.0005
        }
    })

    return (
        <group ref={planetRef} position={position}>
            <mesh>
                <sphereGeometry args={[14, 64, 64]} />
                <meshStandardMaterial
                    map={earthTexture}
                    side={THREE.DoubleSide}
                    toneMapped={false}
                />
            </mesh>
        </group>
    )
}

export default Earth