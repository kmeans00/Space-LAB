import { useRef, useMemo, useEffect } from 'react'
import { useLoader, useFrame, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import * as THREE from 'three'

export default function FloatingRocket() {
    const outerGroupRef = useRef()
    const innerGroupRef = useRef()
    const tailRef = useRef()
    const headRef = useRef()
    const { camera } = useThree()

    const headModel = useLoader(GLTFLoader, '/rocket/headrocket.glb')
    const tailModel = useLoader(GLTFLoader, '/rocket/tailrocket.glb')

    const headObject = useMemo(() => headModel.scene.clone(), [headModel])
    const tailObject = useMemo(() => tailModel.scene.clone(), [tailModel])

    useEffect(() => {
        // 위치 및 스케일 세팅
        if (tailRef.current) {
            tailRef.current.position.set(0, 13, 0)
            tailRef.current.scale.set(0.25, 0.25, 0.25)
        }
        if (headRef.current) {
            headRef.current.position.set(0, -32, 0)
            headRef.current.scale.set(0.65, 0.65, 0.65)
        }
    }, [])

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime()

        // ✅ 부유 애니메이션만 추가
        if (outerGroupRef.current) {
            outerGroupRef.current.position.y = 130 + Math.sin(t * 1.5) * 4
        }

        // ✅ 회전 (기존 유지)
        if (innerGroupRef.current) {
            innerGroupRef.current.rotation.y = t * 0.4
        }

        // ✅ 카메라 고정
        camera.position.set(-15, 420, 750)
        camera.lookAt(new THREE.Vector3(-15, 300, 0))
    })

    return (
        <>
            {/* 아주 기본적인 광원만 (필요 시 제거 가능) */}
            <ambientLight intensity={0.4} />

            <group
                ref={outerGroupRef}
                scale={[13, 13, 13]}
                position={[-70, 130, 0]}
                rotation={[0, 0, Math.PI / 4.5]}
            >
                <group ref={innerGroupRef}>
                    <primitive object={tailObject} ref={tailRef} />
                    <primitive object={headObject} ref={headRef} />
                </group>
            </group>
        </>
    )
}
