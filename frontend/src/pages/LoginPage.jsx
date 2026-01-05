// React-Three-Fiber : Three.js를 React 컴포넌트처럼 사용할 수 있게 해주는 라이브러리
import { Canvas, useThree } from '@react-three/fiber'

// 별 배경 + 행성 컴포넌트 (커스텀 작성한 컴포넌트 가져오기)
import StarsBackground from '../components/SpaceScene'
import Planet from '../components/Planet'

// drei : react-three-fiber용 Three.js 도우미 라이브러리 (컨트롤, 프리로드 등)
import { OrbitControls, Preload } from '@react-three/drei'

// React Router의 useNavigate 훅 - 페이지 이동에 사용
// import { useNavigate } from 'react-router-dom'

// 소셜 로그인 아이콘
import { FcGoogle } from 'react-icons/fc'
import { SiNaver } from 'react-icons/si'
import { RiKakaoTalkFill } from 'react-icons/ri'

// React hook
import { useRef, useEffect, useState } from 'react'

// CSS 파일 가져오기
import '../css/login.css'

// 모달 컴포넌트
import ConfirmModal from '../components/ConfirmModal'
import {useNavigate} from "react-router-dom";

// API tlqkf ㅠㅠ
import {API_BASE_URL} from "../config/api";

// OrbitControls 중심점 수동 설정용 컴포넌트
function CameraControls() {
    const controlsRef = useRef()
    const { camera, gl } = useThree()

    useEffect(() => {
        controlsRef.current.target.set(17, 0, 0)
        camera.lookAt(17, 0, 0)
    }, [camera])

    return (
        <OrbitControls
            ref={controlsRef}
            args={[camera, gl.domElement]}
            enableZoom={false}
            enableRotate={false}
            enablePan={false}
        />
    )
}

// 로그인 페이지 컴포넌트 정의
export default function LoginPage() {
    const [showDeletedModal, setShowDeletedModal] = useState(false)  // 탈퇴 계정 모달

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        if (params.get('error') === 'deleted') {
            setShowDeletedModal(true)
        }
    }, [])

    return (
        <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
            {/*
                Canvas: Three.js의 WebGL 캔버스를 렌더링하는 컨테이너
                camera: 카메라 위치 (x=30, y=0, z=50), 시야각(fov)=45
            */}
            <Canvas camera={{ position: [30, 0, 50], fov: 45 }}>

                {/* ambientLight: 전체적으로 은은한 조명 (intensity: 밝기 0.7) */}
                <ambientLight intensity={0.7} />

                {/* 별 배경 */}
                <StarsBackground />

                {/* 행성 모델 */}
                <Planet position={[-0, 0, 0]} />

                {/* 마우스로 회전만 가능 + 줌, 이동 비활성화 */}
                <CameraControls />

                {/* 필요한 리소스 미리 로드 */}
                <Preload all />
            </Canvas>

            {/* 전체 로그인 UI 중앙 정렬 컨테이너 */}
            <div className="login-center-container">

                {/* Space Lab 메인 로고 */}
                <img src="/assets/mainlogo.png" className="login-logo" alt="logo" />

                {/* 소셜 로그인 버튼 묶음 */}
                <div className="login-buttons">

                    {/* Google */}
                    <a href={`${API_BASE_URL}/oauth2/authorization/google`}>
                    <SocialButton icon={<FcGoogle size={25} />} text="Continue with Google" />
                    </a>

                    {/* Naver */}
                    <a href={`${API_BASE_URL}/oauth2/authorization/naver`}>
                        <SocialButton icon={<SiNaver size={22} color="#03c75a" />} text="Continue with Naver" />
                    </a>

                    {/* Kakao */}
                    <a href={`${API_BASE_URL}/oauth2/authorization/kakao`}>
                        <SocialButton icon={<RiKakaoTalkFill size={25} color="yellow" />} text="Continue with Kakao" />
                    </a>
                </div>
            </div>

            {/* 탈퇴 계정 모달 */}
            <ConfirmModal
                visible={showDeletedModal}
                onClose={() => setShowDeletedModal(false)}
                onConfirm={() => setShowDeletedModal(false)}
                description={
                    "This account has been deactivated.\nYou can re-register using the same ID after 30 days."
                }
                confirmText="OK"
            />
        </div>
    )
}

// 소셜 로그인 버튼 컴포넌트
function SocialButton({ icon, text, onClick }) {
    return (
        <button className="social-button" onClick={onClick}>
            {/* 아이콘 */}
            <div className="social-button-icon">{icon}</div>

            {/* 아이콘, 텍스트 사이 구분선 */}
            <div className="social-button-divider"></div>

            {/* 버튼 텍스트 */}
            <div>{text}</div>
        </button>
    )
}