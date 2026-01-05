import { useRef, useState } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three'
import * as THREE from 'three'

const Planet = ({ position = [0, 0, 0] }) => {
    const planetRef = useRef()
    const earthTexture = useLoader(TextureLoader, '/textures/earth3.jpg')

    const [isDragging, setIsDragging] = useState(false)
    const [prevMouse, setPrevMouse] = useState([0, 0])
    const [velocity, setVelocity] = useState({ x: 0, y: 0 })

    // 마우스 눌렀을 때
    const handlePointerDown = (e) => {
        setIsDragging(true)
        setPrevMouse([e.clientX, e.clientY])
    }

    // 마우스 뗐을 때
    const handlePointerUp = () => {
        setIsDragging(false)
    }

    // 마우스 움직일 때
    const handlePointerMove = (e) => {
        if (!isDragging || !planetRef.current) return

        const [prevX, prevY] = prevMouse
        const deltaX = e.clientX - prevX
        const deltaY = e.clientY - prevY

        const sensitivity = 0.003
        const velX = deltaX * sensitivity
        const velY = deltaY * sensitivity

        // 회전 적용
        planetRef.current.rotation.y += velX
        planetRef.current.rotation.x += velY

        // x축 회전 제한
        planetRef.current.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, planetRef.current.rotation.x))

        // 현재 속도 저장
        setVelocity({ x: velX, y: velY })
        setPrevMouse([e.clientX, e.clientY])
    }

    // 매 프레임마다 감속 처리 (관성 적용)
    useFrame(() => {
        if (!planetRef.current) return

        // 자전 추가
        planetRef.current.rotation.y += 0.0005

        if (!isDragging) {
            // 관성 적용 (점점 감속)
            planetRef.current.rotation.y += velocity.x
            planetRef.current.rotation.x += velocity.y

            // x축 회전 제한
            planetRef.current.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, planetRef.current.rotation.x))

            // 감속 처리
            setVelocity((prev) => ({
                x: prev.x * 0.95,
                y: prev.y * 0.95,
            }))
        }
    })

    return (
    <>
        <ambientLight intensity={0.4} />
        <directionalLight position={[30, 30, 30]} intensity={1.2} />

        <group
            ref={planetRef}
            position={position}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerMove={handlePointerMove}
        >
            <mesh>
                <sphereGeometry args={[16, 64, 64]} />
                <meshStandardMaterial
                    map={earthTexture}
                    side={THREE.DoubleSide}
                    toneMapped={false}
                />
            </mesh>
        </group>
    </>
    )
}

export default Planet
