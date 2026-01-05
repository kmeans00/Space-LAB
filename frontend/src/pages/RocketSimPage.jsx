import { Canvas } from '@react-three/fiber'
import { OrbitControls, Preload } from '@react-three/drei'
import { useRef, useState, useEffect, Suspense } from 'react'

import Skybox from '../components/Skybox'
import RocketGraphs from '../components/RocketGraphs'
import RocketLoading from '../components/RocketLoading'

export default function RocketSimPage() {
  const rocketRef = useRef()
  const [graphData, setGraphData] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const [simulationStarted, setSimulationStarted] = useState(false)

  const [minTimePassed, setMinTimePassed] = useState(false)
  const [skyboxLoaded, setSkyboxLoaded] = useState(false)

  const isReady = minTimePassed && skyboxLoaded

  // ✅ 최소 2초 타이머
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimePassed(true)
    }, 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {simulationStarted && <RocketGraphs graphData={graphData} />}

      {/* ✅ 3D 씬: 항상 Suspense 안에서 로딩 */}
      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [0, 400, 900], fov: 70, near: 0.5, far: 1000000 }}
        >
          <OrbitControls
            target={[0, 300, 0]}
            enableRotate={false}
            enableZoom={true}
            enablePan={false}
          />
          <ambientLight intensity={1.5} />
          <directionalLight position={[200, 500, 300]} intensity={2} />

          <Skybox
            rocketRef={rocketRef}
            setGraphData={setGraphData}
            setSimulationStarted={setSimulationStarted}
            onLoaded={() => setSkyboxLoaded(true)}
          />

          <Preload all />
        </Canvas>
      </Suspense>

      {/* ✅ 최소 시간 + 로딩 완료까지 로딩 페이지 덮기 */}
      {(!minTimePassed || !skyboxLoaded) && (
        <RocketLoading until="manual" />
      )}
    </div>
  )
}
