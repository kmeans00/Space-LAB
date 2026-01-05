'use client';

// React 기본 Hook
import { useEffect, useRef, useState } from 'react';

// 페이지 이동을 위한 리액트 라우터 훅
import { useNavigate } from 'react-router-dom';

// 스타일 파일 (Vanilla CSS 방식)
import '../css/main.css';

// 헤더 불러오기
import Header from '../components/Header';

// Three.js 관련 추가 컴포넌트
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Preload } from '@react-three/drei';
import StarsBackground from '../components/SpaceScene';
import Earth from '../components/Earth';
import Satellite from '../components/Satellite';
import FloatingRocket from '../components/FloatingRocket';
import GraphBackground from '../components/GraphBackground';

// 로딩 화면 불러오기
import RocketLoading from '../components/RocketLoading'; // 로딩 컴포넌트 import

// 카메라 고정 컨트롤러
function CameraControls() {
    return (
        <OrbitControls
            enableZoom={false}
            enableRotate={false}
            enablePan={false}
        />
    );
}

// 스크롤 시 애니메이션 트리거용 커스텀 훅
function useScrollAnimation(className = 'fade-in-up') {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('show');
                } else {
                    el.classList.remove('show'); // 다시 올라가면 효과 제거
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return ref;
}

export default function MainPage() {
    const navigate = useNavigate(); // 페이지 이동 함수
    const [loading, setLoading] = useState(true); // 로딩 상태

    useEffect(() => {
        // 페이지 진입 시 맨 위로 스크롤
        window.scrollTo(0, 0);

        // timeout 기준 로딩 해제 처리
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 3000);

        return () => clearTimeout(timeout);
    }, []);

    // 각 섹션에 스크롤 애니메이션 적용
    const section2Ref = useScrollAnimation();
    const section3Ref = useScrollAnimation();

    return (
        <>
            {/* 로딩 중이면 RocketLoading 오버레이 표시 */}
            {loading && <RocketLoading until="timeout" timeout={3000} />}

            {/* Header + 메인 콘텐츠 fade-in */}
            <div className={`main-wrapper ${loading ? 'fade-out' : 'fade-in'}`}>
                {/* Header 불러오기 */}
                <Header />

                {/* 메인 콘텐츠 */}
                <div className="main-container">
                    {/* Section 1 */}
                    <section className="main-section dark-gradient">
                        <Canvas className="main-section-canvas" camera={{ position: [0, 0, 50], fov: 60 }}>
                            <ambientLight intensity={1.8} />
                            <StarsBackground />
                            <Earth position={[22, -2, 0]} scale={0.4} />
                            <Satellite center={[22, -2, 0]} radius={15} speed={0.5} />
                            <CameraControls />
                            <Preload all />
                        </Canvas>

                        <div className="main-section-content">
                            <h1 className="title">Launch Your <br /> Satellite</h1>
                            <p className="subtitle">
                                Simulate. Launch. Analyze.<br />
                                Explore the universe with our custom-built physics engine.
                            </p>
                            <button className="start-button" onClick={() => navigate('/launch')}>
                                Get Started
                            </button>
                        </div>
                    </section>

                    {/* Section 2 */}
                    <section className="main-section light-gradient" ref={section2Ref}>
                        <Canvas camera={{ position: [0, 0, 10], fov: 35 }}>
                            <ambientLight intensity={1.5} />
                            <directionalLight position={[10, 10, 10]} intensity={1.2} />
                            <FloatingRocket />
                            <Preload all />
                        </Canvas>

                        <div className="main-section-content right-align">
                            <h1 className="title">Rocket Theory <br /> Overview</h1>
                            <p className="subtitle">
                                Understand the principles of thrust,<br />
                                flight dynamics, and launch physics.
                            </p>
                            <button className="start-button" onClick={() => navigate('/theory')}>
                                Learn More
                            </button>
                        </div>
                    </section>

                    {/* Section 3 */}
                    <section className="main-section gradient-2" ref={section3Ref} id="section3" style={{ position: 'relative' }}>
                        <GraphBackground />
                        <div className="main-section3-content">
                            <h1 className="title">Simulation History<br /> & User Statistics</h1>
                            <p className="subtitle">
                                Track your missions, visualize performance,<br />
                                and relive your launch legacy.
                            </p>
                            <button className="start-button" onClick={() => navigate('/statistics')}>
                                View Statistics
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
