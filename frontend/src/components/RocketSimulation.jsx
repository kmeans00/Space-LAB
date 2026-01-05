import { useLoader, useFrame, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { useRef, useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import BoosterFlame from '../components/BoosterFlame'
import { API_BASE_URL } from '../config/api'

import * as THREE from 'three'

RocketSimulation.lastLoggedSecond = -1

export default function RocketSimulation({ setIsInOrbit, onSkyFadeStart, setGraphData, setSimulationStarted }) {
  const rocketRef = useRef()
  const headRef = useRef()
  const tailRef = useRef()
  const navigate = useNavigate()
  
  const headModel = useLoader(GLTFLoader, '/rocket/headrocket.glb')
  const tailModel = useLoader(GLTFLoader, '/rocket/tailrocket.glb')
  const { camera } = useThree()

  const [enteredOrbit, setEnteredOrbit] = useState(false)
  const [logData, setLogData] = useState([])            // 시뮬레이션 좌표 로그
  const [index, setIndex] = useState(0)                 // 현재 인덱스
  const [lastTime, setLastTime] = useState(0)           // 마지막 프레임 시간
  const [isRunning, setIsRunning] = useState(false)     // 시뮬 실행 여부
  const [moveCount, setMoveCount] = useState(0)         // 이동 횟수
  const [prevStage, setPrevStage] = useState(null)      // 이전 로켓 단계
  const [currentStage, setCurrentStage] = useState(1)   // 현재 로켓 단계
  const [startTime, setStartTime] = useState(null)      // 시뮬 시작 시간
  const [isGraphFinished, setIsGraphFinished] = useState(false) // 그래프 끝난 시간


  // 로켓 1단 분리용 관련 변수
  const [tailZOffset, setTailZOffset] = useState(0)
  const [tailDetached, setTailDetached] = useState(false)

  const tickInterval = 100

  const headObject = useMemo(() => headModel.scene.clone(), [headModel])
  const tailObject = useMemo(() => tailModel.scene.clone(), [tailModel])

  // 로켓 분리를 위해 초기 위치 설정
  useEffect(() => {
    if (tailRef.current) {
      tailRef.current.position.set(0, 13, 0)
      tailRef.current.scale.set(0.25, 0.25, 0.25)
    }
    if (headRef.current) {
      headRef.current.position.set(0, -32, 0)
      headRef.current.scale.set(0.65, 0.65, 0.65)
    }
  }, [])

  // 로그 파일에서 필요한 값들 불러오기
    useEffect(() => {
        const logPath = localStorage.getItem("simulationLogPath")
        if (!logPath) return

        fetch(`${API_BASE_URL}${logPath}`)

      .then(res => res.text())
      .then(text => {
        const cleaned = text.replace(/:Infinity/g, ':null')
        const json = JSON.parse(cleaned)
        const formatted = json.map(entry => ({
          x: parseFloat(((entry.positionX || 0) / 1000000).toFixed(3)),
          y: parseFloat(((entry.altitude || 0)).toFixed(3)),
          z: parseFloat(((entry.positionZ || 0) / 1000000).toFixed(3)),
          stage: entry.stage,
          fuelRemaining: entry.fuelRemaining ?? 0,
          dragForce: entry.dragForce ?? 0,
          flightPathAngle: entry.flightPathAngle ?? 0
        }))
        setLogData(formatted)
      })
      .catch(err => {
        console.error("❌ log.json fetch 실패:", err)
      })
  }, [])

  /* 로켓 비행 결과 가져오기 */
    useEffect(() => {
      if (!isGraphFinished) return;

      const timer = setTimeout(() => {
        const logPath = localStorage.getItem("simulationLogPath");
        if (!logPath) return;

        fetch(`${API_BASE_URL}/api/engine/result?path=${encodeURIComponent(logPath)}`)
          .then(res => res.json())
          .then(data => {
            console.log("🚀 시뮬레이션 DB 결과:", data);
            navigate('/satellite', {
              state: {
                orbit: data.finalOrbitRegion,
                x: data.finalPosX,
                y: data.finalPosY,
                z: data.finalPosZ
              }
            });
          })
          .catch(err => {
            console.error("❌ DB에서 시뮬레이션 결과 가져오기 실패:", err);
          });

      }, 5000)

      return () => clearTimeout(timer)
  }, [isGraphFinished])



  // 로켓 위치 및 상태 갱신 
  useFrame(() => {
    if (!rocketRef.current || logData.length === 0) return
    const now = performance.now()
    if (!isRunning || !startTime) return

    const timeSinceStart = now - startTime
    const currentSecond = Math.floor(timeSinceStart / 1000)

    // 현재 위치 계산 및 이동 처리
    if (index < logData.length) {
      const entry = logData[index]
      const target = new THREE.Vector3(entry.x, entry.y, entry.z)

      // 궤도 진입 판정 (고도 70km 이상)
      if (target.y > 70000 && !enteredOrbit) {
        setIsInOrbit(true)
        setEnteredOrbit(true)
      }

      // 위치 선형 보간으로 이동 (부드러운 이동)
      const newPos = new THREE.Vector3().lerpVectors(
        rocketRef.current.position,
        target,
        0.001
      )
      rocketRef.current.position.copy(newPos)

      // 3초 이후부터 비행 각도 적용
      if (timeSinceStart > 3000) {
        const angleRad = ((90 - (entry.flightPathAngle ?? 0)) * Math.PI) / 180
        rocketRef.current.rotation.x = THREE.MathUtils.lerp(
          rocketRef.current.rotation.x,
          -angleRad,
          0.01
        )
      }

      // 배경 페이드 트리거 (고도 5km 이상 돌파)
      const nextStage = entry?.stage
      if (
        logData.length > index + 60 &&
        entry?.y < 5000 &&
        logData[index + 10]?.y >= 5000 &&
        typeof onSkyFadeStart === 'function'
      ) {
        onSkyFadeStart()
      }

      // 로켓 분리 감지 (stage 1 → 2)
      if (nextStage !== undefined && nextStage !== prevStage) {
        if (prevStage === 1 && nextStage === 2) {
          setTailDetached(true) // ✅ 꼬리 분리 애니메이션 시작
          setTailZOffset(0)
          console.log(`[🚀 로켓 분리 감지] stage 1 ➝ 2, 시간: ${performance.now().toFixed(0)}ms`)
        }
        setPrevStage(nextStage)
        if (nextStage > currentStage) setCurrentStage(nextStage)
      }

      // 데이터 저장 (그래프용)
      if (now - lastTime >= tickInterval) {
        const nextIndex = index + 1
        setIndex(nextIndex)
        setLastTime(now)
        setMoveCount(prev => prev + 1)

        // 꼬리 분리 애니메이션 처리 (z축 방향으로 천천히 뒤로 이동)
        if (isRunning && currentSecond !== RocketSimulation.lastLoggedSecond) {
          RocketSimulation.lastLoggedSecond = currentSecond
          setGraphData(prev => [
            ...prev,
            {
              time: currentSecond,
              altitude: entry?.y ?? 0,
              velocity: 0,
              fuel: entry?.fuelRemaining ?? 0,
              drag: entry?.dragForce ?? 0
            }
          ])
        }

        if (index >= logData.length - 1 && !isGraphFinished) {
          setIsGraphFinished(true)
        }

      }
    }

    // ✅ 꼬리 분리 애니메이션: 사용자 쪽으로 z축으로 다가오기
    if (tailRef.current && tailDetached) {
      setTailZOffset(prev => prev - 0.05)
      tailRef.current.position.set(0, 12 + tailZOffset, 0 + tailZOffset)
    }

    // 카메라: 로켓 뒤에서 따라가기
    const rocketPos = rocketRef.current.position
    camera.position.set(rocketPos.x, rocketPos.y + 400, rocketPos.z + 950)
    camera.lookAt(new THREE.Vector3(rocketPos.x, rocketPos.y + 300, rocketPos.z))
  })

  return (
    <>
      <group
        ref={rocketRef}
        scale={[25, 25, 25]}
        position={[0, 0, 0]}
        onClick={() => {
          setStartTime(performance.now()) // 시작 시간 기록
          setIsRunning(true)              // 실행 플래그
          setSimulationStarted(true)      // 부모에게 시작 알림
        }}
      >
        <primitive object={tailObject} ref={tailRef} />
        <primitive object={headObject} ref={headRef} />
     
      {isRunning && !tailDetached && (
         <BoosterFlame position={[0, -4, 0]} size={200} />
      )}
        
      </group>
    </>
  )
}
