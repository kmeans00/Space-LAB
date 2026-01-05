// RocketLoading.jsx
import React, { useRef, useState, useEffect } from 'react'

// Three.js 관련 hook 및 유틸
import { Canvas, useLoader, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'

// 모델 로더, 부스터 불꽃, 스타일
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import * as THREE from 'three'
import BoosterFlame from './BoosterFlame'
import '../css/rocketLoading.css'

/**
 * Rocket 컴포넌트 - 애니메이션 되는 로켓과 부스터
 */
function Rocket() {
    const ref = useRef()
    const model = useLoader(GLTFLoader, '/textures/rocket1.glb')

    useEffect(() => {
        model.scene.traverse(child => {
        })
    }, [model])

    // 로켓 아래에서 출발 (y: -3부터 시작)
    useFrame(() => {
        if (ref.current) {
            ref.current.position.y += 0.02
            if (ref.current.position.y > 5) {
                ref.current.position.y = -3 // 처음보다 더 아래에서 시작
            }
        }
    })

    // 별 회전 유지
    useFrame(({ scene }) => {
        const stars = scene.getObjectByName('stars')
        if (stars) {
            stars.rotation.y += 0.0002
        }
    })

    return (
        <group ref={ref} scale={0.2} position={[0, -3, 0]}>
            <primitive object={model.scene} />
            <BoosterFlame position={[0, -1.2, 0]} />
        </group>
    )
}

/**
  RocketLoading 컴포넌트
  @param {'timeout' | 'manual'} until - 로딩 종료 방식 ('timeout' 또는 'manual')
  @param {number} [timeout=2000] - timeout 방식일 때 로딩 지속 시간(ms)
  @param {Function} [onDone] - 로딩 종료 후 실행할 콜백 함수 (timeout 방식에서만 사용)
 */
export default function RocketLoading({ until = 'timeout', timeout = 2000, onDone }) {
    const [visible, setVisible] = useState(true)

    // timeout 방식일 경우 일정 시간 후 로딩 종료
    useEffect(() => {
        if (until === 'timeout') {
            const t = setTimeout(() => {
                setVisible(false)
                if (onDone) onDone()
            }, timeout)
            return () => clearTimeout(t)
        }
    }, [until, timeout, onDone])

    if (!visible) return null

    return (
        <div className="rocket-loading">
            <Canvas camera={{ position: [0, 4, 13], fov: 55 }}>
                {/* 기본 조명과 배경 별 */}
                <ambientLight intensity={1.5} />
                <pointLight position={[10, 10, 10]} intensity={2} />
                <Stars radius={100} depth={50} count={5000} factor={4} fade name="stars" />
                <Rocket />
                <OrbitControls enableZoom={false} enableRotate={false} />
            </Canvas>

            {/* 하단 텍스트 */}
            <div className="loading-text">Loading...</div>
        </div>
    )
}