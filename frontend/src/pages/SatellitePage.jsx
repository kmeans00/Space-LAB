import { useLocation } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Earth from '../components/Earth'
import SpaceScene from '../components/SpaceScene'
import Rocket from '../components/Rocket'
import * as THREE from 'three'
import { useState } from 'react'
import ResultReport from '../components/ResultReport'
import { API_BASE_URL } from '../config/api'

export default function SatellitePage() {
  const location = useLocation()
  const { orbit, x, y, z } = location.state || {}

  const [livePosition, setLivePosition] = useState(new THREE.Vector3(0, 0, 0))
  const [showResult, setShowResult] = useState(false)
  const [resultData, setResultData] = useState(null)
  const [graphData, setGraphData] = useState([])

  const getOrbitScale = (orbitType) => {
    switch (orbitType) {
      case 'LEO': return 0.000003
      case 'MEO': return 0.00001
      case 'GEO': return 0.000015
      default: return 0.000006
    }
  }

  const scaleFactor = getOrbitScale(orbit)

  const satellitePosition = new THREE.Vector3(
    (x ?? 0) * scaleFactor,
    (y ?? 0) * scaleFactor,
    (z ?? 0) * scaleFactor
  )

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
      <Canvas camera={{ position: [0, 0, 70], fov: 40 }}>
        <ambientLight intensity={2.5} />
        <directionalLight position={[20, 10, 10]} intensity={3} castShadow />
        <SpaceScene />
        <Earth position={[0, 0, 0]} scale={0.071} />
        <Rocket initialPosition={satellitePosition} onPositionChange={setLivePosition} />
        <OrbitControls minDistance={50} maxDistance={110} />
      </Canvas>


      {/* 🛰️ 실시간 위치 정보 (우주 스타일) */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        right: 30,
        background: 'rgba(255, 255, 255, 0.07)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 0 10px rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderRadius: '16px',
        padding: '20px',
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#e0e0e0',
        width: '280px',
        zIndex: 10
      }}>
        <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px', color: '#ffde59' }}>
          🛰️ 위성 정보
        </div>
        <div style={{ color: '#ffffffaa', fontWeight: 'bold', marginBottom: '4px' }}>
          📍 현재 위치 (실제 거리 기준)
        </div>
        <div style={{ marginBottom: '2px' }}>X: {(livePosition.x / scaleFactor).toFixed(0)} m</div>
        <div style={{ marginBottom: '2px' }}>Y: {(livePosition.y / scaleFactor).toFixed(0)} m</div>
        <div style={{ marginBottom: '2px' }}>Z: {(livePosition.z / scaleFactor).toFixed(0)} m</div>
        <div style={{ marginBottom: '12px' }}>고도: {(livePosition.length() / scaleFactor - 6371000).toFixed(0)} m</div>

        <button
          style={{
            width: '100%',
            background: 'linear-gradient(135deg,rgb(206, 209, 49),rgb(149, 166, 39))',
            color: 'white',
            fontWeight: 'bold',
            padding: '10px 0',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
            transition: 'all 0.2s ease-in-out'
          }}
          onClick={async () => {
            const logPath = localStorage.getItem("simulationLogPath")
            if (!logPath) {
              alert("❌ 저장된 로그 경로가 없습니다.")
              return
            }

            try {
              const res = await fetch(`${API_BASE_URL}/api/engine/result?path=${encodeURIComponent(logPath)}`)
              const data = await res.json()

              const dummyGraph = Array.from({ length: 20 }, (_, i) => ({
                time: i,
                altitude: data.finalAltitude + i * 500
              }))

              setResultData(data)
              setGraphData(dummyGraph)
              setShowResult(true)

            } catch (err) {
              console.error("❌ 결과 데이터 불러오기 실패:", err)
              alert("결과 데이터 로딩 중 오류가 발생했습니다.")
            }
          }}
        >
          🚀 결과 보기
        </button>
      </div>

      {showResult && (
        <ResultReport
          status="completed"
          resultData={resultData}
          graphData={graphData}
          onClose={() => setShowResult(false)}
        />
      )}
    </div>
  )
}
