import React, { useEffect, useRef, useState } from 'react';
import '../css/theory.css';
import Header from '../components/Header';

function TheoryImage({ src, alt, id }) {
    const ref = useRef();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setVisible(entry.isIntersecting),
            { threshold: 0.1 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <img
            id={id}
            ref={ref}
            src={src}
            alt={alt}
            className={`theory-img ${visible ? 'visible' : ''}`}
        />
    );
}

function SubTitle({ id, children }) {
    return <h3 id={id} className="theory-item-title">{children}</h3>;
}

function WikiSection({ id, title, children }) {
    return (
        <section id={id} className="theory-section">
            <div className="section-inner">
                <h2 className="theory-section-title">{title}</h2>
                {children}
            </div>
        </section>
    );
}

function WikiNav({ sections }) {
    const handleClick = (e, id, parentId) => {
        e.preventDefault();
        if (parentId) {
            const accordion = document.getElementById(parentId);
            accordion?.classList.add('active');
        }
        const target = document.getElementById(id);
        if (target) {
            const offset = target.offsetTop - 100;
            document.querySelector('.theory-viewport')?.scrollTo({ top: offset, behavior: 'smooth' });
        }
    };

    return (
        <aside className="side-nav">
            <div className="side-nav-header">목차</div>
            <ul>
                {sections.map(section => (
                    <li key={section.id}>
                        <a href={`#${section.id}`} onClick={(e) => handleClick(e, section.id)}>{section.title}</a>
                        {section.children && (
                            <ul style={{ paddingLeft: '12px', marginTop: '4px' }}>
                                {section.children.map(sub => (
                                    <li key={sub.id}>
                                        <a href={`#${sub.id}`} onClick={(e) => handleClick(e, sub.id, section.id)}>
                                            {sub.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </aside>
    );
}

export default function TheoryPage() {
    const sections = [
        {
            id: 'thrust',
            title: '1. 로켓 추진 이론',
            children: [
                { id: 'thrust-calc', title: '1.1. 추력 계산' },
                { id: 'stage-sep', title: '1.2. 스테이지 분리' },
                { id: 'gravity-turn', title: '1.3. 중력 전환 기동' },
                { id: 'net-accel', title: '1.4. 순가속도 계산' }
            ]
        },
        {
            id: 'drag',
            title: '2. 대기 저항',
            children: [
                { id: 'air-density', title: '2.1. 공기 밀도 모델' },
                { id: 'drag-force', title: '2.2. 항력 계산 공식' },
                { id: 'cd-mach', title: '2.3. 항력계수 보간' },
                { id: 'air-effect', title: '2.4. 공기 저항 영향' }
            ]
        },
        {
            id: 'orbit',
            title: '3. 궤도 역학',
            children: [
                { id: 'kepler1', title: '3.1. 케플러 제1법칙' },
                { id: 'kepler2', title: '3.2. 케플러 제2법칙' },
                { id: 'kepler3', title: '3.3. 케플러 제3법칙' },
                { id: 'orbital', title: '3.4. 궤도 방정식' }
            ]
        },
        {
            id: 'elliptic',
            title: '4. 타원 궤도 도식',
            children: [
                { id: 'ellipticorbit', title: '4.1. 타원 궤도 도식 설명' }
            ]
        }
    ];

    useEffect(() => {
        const hash = window.location.hash.replace('#', '');
        if (hash) {
            const target = document.getElementById(hash);
            if (target) {
                const offset = target.offsetTop - 100;
                document.querySelector('.theory-viewport')?.scrollTo({ top: offset, behavior: 'auto' });
            }
        }
    }, []);

    useEffect(() => {
        const container = document.querySelector('.theory-viewport');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    const id = entry.target.id;
                    const navItem = document.querySelector(`.side-nav a[href="#${id}"]`);
                    if (entry.isIntersecting) {
                        document.querySelectorAll('.side-nav a').forEach(a => a.classList.remove('active'));
                        if (navItem) navItem.classList.add('active');
                    }
                });
            },
            {
                threshold: 0.1,
                root: container
            }
        );

        document.querySelectorAll('[id]').forEach(el => observer.observe(el));

        return () => observer.disconnect();
    }, []);

    return (
        <div className="theory-viewport">
            <div className="theory-wrapper fade-in">
                <Header />
                <WikiNav sections={sections} />
                <main className="theory-container">

                    {/* 1. 로켓 추진 이론 (Rocket Thrust Theory) */}
                    <WikiSection id="thrust" title="1. 로켓 추진 이론 (Rocket Thrust Theory)">
                        <p>로켓이 어떻게 추력을 생성하고, 질량이 변화하며, 어떤 방식으로 궤도 진입을 위한 전환 기동을 하는지 설명합니다.</p>
                        <SubTitle id="thrust-calc">1.1. 추력 계산 (Thrust Computation)</SubTitle>
                        <TheoryImage id="thrust-calc" src="../textures/thrustcomputation.png" alt="추력 계산" />
                        <SubTitle id="stage-sep">1.2. 질량 변화와 스테이지 분리</SubTitle>
                        <TheoryImage id="stage-sep" src="../textures/stageseparation.png" alt="스테이지 분리" />
                        <SubTitle id="gravity-turn">1.3. 중력 전환 기동 (Gravity Turn Maneuver)</SubTitle>
                        <TheoryImage id="gravity-turn" src="../textures/gravityturn.png" alt="중력 전환 기동" />
                        <SubTitle id="net-accel">1.4. 순가속도 계산 (Net Acceleration)</SubTitle>
                        <TheoryImage id="net-accel" src="../textures/netacceleration.png" alt="순가속도" />
                    </WikiSection>

                    {/* 2. 공기역학 및 대기 저항 (Aerodynamics & Atmospheric Drag) */}
                    <WikiSection id="drag" title="2. 공기역학 및 대기 저항 (Aerodynamics & Atmospheric Drag)">
                        <p>공기의 밀도 변화, 항력 계산 공식, 항력 계수 변화 등을 통해 로켓에 미치는 영향을 시각적으로 설명합니다.</p>
                        <SubTitle id="air-density">2.1. 공기 밀도 모델 (Air Density Model)</SubTitle>
                        <TheoryImage id="air-density" src="../textures/airdensity.png" alt="공기 밀도 모델" />
                        <SubTitle id="drag-force">2.2. 항력 계산 공식 (Drag Force Equation)</SubTitle>
                        <TheoryImage id="drag-force" src="../textures/dragforce.png" alt="항력 계산 공식" />
                        <SubTitle id="cd-mach">2.3. 항력계수 보간 (Cd vs. Mach)</SubTitle>
                        <TheoryImage id="cd-mach" src="../textures/cdmach.png" alt="항력계수 보간" />
                        <SubTitle id="air-effect">2.4. 공기 저항이 로켓 시뮬레이션에 미치는 영향</SubTitle>
                        <TheoryImage id="air-effect" src="../textures/aireffectrocket.png" alt="공기 저항 영향" />
                    </WikiSection>

                    {/* 3. 궤도 역학 (Orbital Mechanics) */}
                    <WikiSection id="orbit" title="3. 궤도 역학 (Orbital Mechanics)">
                        <p></p>
                        <SubTitle id="kepler1">3.1. 케플러 제1법칙 - 타원 궤도 법칙 (Kepler's law of ellipses)</SubTitle>
                        <TheoryImage id="kepler1" src="../textures/kepler1.png" alt="제1법칙" />
                        <SubTitle id="kepler2">3.2. 케플러 제2법칙 - 면적 속도 이동 법칙 (Kepler's law of equal areas)</SubTitle>
                        <TheoryImage id="kepler2" src="../textures/kepler2.png" alt="제2법칙" />
                        <SubTitle id="kepler3">3.3. 케플러 제3법칙 - 조화 법칙 (Kepler's law of periods)</SubTitle>
                        <TheoryImage id="kepler3" src="../textures/kepler3.png" alt="제3법칙" />
                        <SubTitle id="orbital">3.4. 궤도 방정식 - 뉴턴역학과 케플러 법칙 (Orbital Equation)</SubTitle>
                        <TheoryImage id="orbital" src="../textures/orbitalequation.png" alt="궤도방정식" />
                    </WikiSection>

                    {/* 4. 타원 궤도 도식 (Elliptic Orbit) */}
                    <WikiSection id="elliptic" title="4. 타원 궤도 도식 (Elliptic Orbit)">
                        <SubTitle id="ellipticorbit">4.1. 타원 궤도 도식 설명</SubTitle>
                        <TheoryImage id="ellipticorbit" src="../textures/ellipticorbit.png" alt="타원궤도도식" />
                    </WikiSection>
                </main>
            </div>
        </div>
    );
}
