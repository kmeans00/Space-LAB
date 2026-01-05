import { useState, useEffect } from 'react';
import '../css/collapsible.css';

function ToggleBlock({ title, children }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div onClick={(e) => e.stopPropagation()}>
            <div
                className="simple-toggle"
                onClick={(e) => {
                    e.stopPropagation(); // 상위 아코디언 닫힘 방지
                    setIsOpen(!isOpen);
                }}
            >
                <span className="toggle-icon">{isOpen ? '▼' : '▶'}</span> {title}
            </div>
            {isOpen && <div className="simple-toggle-content">{children}</div>}
        </div>
    );
}

const items = [
    {
        id: 1,
        title: '로켓 추진 이론 (Rocket Thrust Theory)',
        content: (
            <>
                <ToggleBlock title="추력 계산 (Thrust Computation)">
                    <img
                        src="../textures/thrustcomputation.png"
                        alt="추력 계산"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="질량 변화와 스테이지 분리">
                    <img
                        src="../textures/stageseparation.png"
                        alt="스테이지 분리"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="중력 전환 기동 (Gravity Turn Maneuver)">
                    <img
                        src="../textures/gravityturn.png"
                        alt="중력 전환"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="순가속도 계산 (Net Acceleration)">
                    <img
                        src="../textures/netacceleration.png"
                        alt="순가속도"
                        className="theory-img"
                    />
                </ToggleBlock>
            </>
        )
    },
    {
        id: 2,
        title: '위성 궤도 역학 (Satellite Orbital Mechanics)',
        content: (
            <>
            </>
        )
    },
    {
        id: 3,
        title: '공기역학 및 대기 저항 (Aerodynamics & Atmospheric Drag)',
        content: (
            <>
                <p>
                    로켓이 지구 대기권을 통과할 때, 공기 분자와의 상호작용으로 인해 '항력(Drag)'이라는 저항력이 발생한다.
                    이 힘은 로켓의 속도 감소, 연료 소모 증가, 궤도 진입 실패 등의 원인이 되므로,
                    실제 발사체 설계 및 시뮬레이션에서 매우 중요한 물리 요소이다.
                </p>
                <ToggleBlock title="공기 밀도 모델 (Air Density Model)">
                    <img
                        src="../textures/airdensity.png"
                        alt="공기 밀도 모델"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="항력 계산 공식 (Drag Force Equation)">
                    <img
                        src="../textures/dragforce.png"
                        alt="항력 계산 공식"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="항력계수 보간 (Cd vs. Mach)">
                    <img
                        src="../textures/cdmach.png"
                        alt="항력계수 보간"
                        className="theory-img"
                    />
                </ToggleBlock>
                <ToggleBlock title="공기 저항이 로켓 시뮬레이션에 미치는 영향">
                    <img
                        src="../textures/aireffectrocket.png"
                        alt="공기 저항이 로켓 시뮬레이션에 미치는 영향"
                        className="theory-img"
                    />
                </ToggleBlock>
            </>
        )
    },
];

export default function CollapsibleSection({ onOpenChange }) {
    const [openId, setOpenId] = useState(null);
    const isAnyOpen = openId !== null;

    useEffect(() => {
        if (onOpenChange) {
            onOpenChange(isAnyOpen);
        }
    }, [isAnyOpen, onOpenChange]);

    return (
        <div className={`collapsible-wrapper ${isAnyOpen ? 'open-mode' : ''}`}>
            {items.map(item => {
                const isOpen = openId === item.id;

                return (
                    <div
                        key={item.id}
                        className={`section-box ${isOpen ? 'active' : ''} ${isAnyOpen && !isOpen ? 'hide' : ''}`}
                        onClick={() => setOpenId(prev => (prev === item.id ? null : item.id))}
                    >
                        <div className="section-header">
                            <span>{item.title}</span>
                            <span className="arrow">{isOpen ? '▲ ' : '▼ '}</span>
                        </div>

                        {isOpen && (
                            <div className="section-body">
                                {item.content}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
