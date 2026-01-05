// React 기본 Hook
import { useEffect, useState, useRef } from 'react';

// 페이지 이동을 위한 리액트 라우터 훅
import { Link } from 'react-router-dom';

// CSS 불러오기
import '../css/header.css';

// 모달 컴포넌트 불러오기
import ConfirmModal from '../components/ConfirmModal';

export default function Header() {
    const [showMenu, setShowMenu] = useState(window.innerWidth >= 1200);
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [userProfile, setUserProfile] = useState('/textures/profile.png');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false); // 이 위치로 옮겨야 함
    const [showProfileModal, setShowProfileModal] = useState(false); // 프로필 모달 열기 상태
    const [showDeleteModal, setShowDeleteModal] = useState(false); // 회원 탈퇴 모달 상태

    const modalRef = useRef(); // 모달 외부 클릭 감지용

    // 반응형 메뉴 처리
    useEffect(() => {
        const handleResize = () => {
            setShowMenu(window.innerWidth >= 1200);
        };
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // 유저 정보 가져오기
    useEffect(() => {
        fetch('/api/user/info', { credentials: 'include' })
            .then(res => res.json())
            .then(data => {
                if (data.userProfile && data.userProfile.startsWith('http')) {
                    setUserProfile(data.userProfile);
                } else {
                    setUserProfile('/textures/profile.png');
                }

                // 필드명이 name/email일 경우 대응
                setUserName(data.userName || data.name || 'Unknown');
                setUserEmail(data.userEmail || data.email || 'no-email@example.com');
            })
            .catch(() => {
                setUserProfile('/textures/profile.png');
                setUserName('Unknown');
                setUserEmail('no-email@example.com');
            });
    }, []);

    // 모달 외부 클릭 시 닫기
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (modalRef.current && !modalRef.current.contains(e.target)) {
                setShowProfileModal(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 로그아웃 처리 함수
    const handleLogout = async () => {
        try {
            const res = await fetch('/logout', {
                method: 'POST',
                credentials: 'include',
            });

            if (res.ok) {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '/'; // 정상 로그아웃 시 메인으로 이동
            } else {
                console.error(`[Logout Error] 서버 응답 상태: ${res.status}`);
            }
        } catch (e) {
            console.error('[Logout Exception] 로그아웃 중 예외 발생:', e);
        }
    };

    // 회원 탈퇴 처리 함수
    const handleDeleteAccount = async () => {
        try {
            const res = await fetch('/api/user/delete', {
                method: 'POST',
                credentials: 'include',
            });

            if (res.status === 200) {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '/';
            } else if (res.status === 401) {
                alert("로그인이 필요합니다.");
            } else {
                alert("탈퇴 처리 중 오류가 발생했습니다.");
            }
        } catch (e) {
            console.error('탈퇴 요청 중 예외 발생:', e);
            alert("서버 오류로 탈퇴 실패");
        }
    };

    return (
        <header className="custom-header">
            <div className="logo-area">
                <Link to="/main">
                    <img src="/assets/mainlogo.png" alt="SPACELAB Logo" className="header-logo" />
                </Link>
            </div>

            {showMenu && (
                <nav className="menu-area">
                    <Link to="/theory#thrust" className="menu-link">ROCKET THEORY</Link>
                    <Link to="/launch" className="menu-link">LAUNCH SIMULATION</Link>

                    <div
                        className="nav-item-with-dropdown"
                        onMouseEnter={() => setIsDropdownOpen(true)}
                        onMouseLeave={() => setIsDropdownOpen(false)}
                    >
                    <Link to="/history" className="menu-link">HISTORY</Link>
                        <ul className={`dropdown-menu ${isDropdownOpen ? 'open' : ''}`}>
                            <li><Link to="/history">My Records</Link></li>
                            <li><Link to="/history?mode=all">All User Records</Link></li>
                            <li><Link to="/statistics">STATISTICS</Link></li>
                        </ul>
                    </div>
                </nav>
            )}

            <div className="profile-area">
                <img
                    src={userProfile}
                    alt="UserProfile"
                    className="profile-img"
                    onClick={() => setShowProfileModal(!showProfileModal)}
                />
                {showProfileModal && (
                    <div className="profile-modal" ref={modalRef}>
                        <img src={userProfile} alt="Profile" className="modal-profile-img" />
                        <div className="profile-info">
                            <div className="profile-name">{userName}</div>
                            <div className="profile-email">{userEmail}</div>
                        </div>
                        <button className="logout-button" onClick={handleLogout}>Logout</button>
                        <div className="delete-account" onClick={() => setShowDeleteModal(true)}>Delete Account</div>
                    </div>
                )}
            </div>

            <ConfirmModal
                visible={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDeleteAccount}
                description={
                    "Are you sure you want to delete your account?\nThis action cannot be undone."
                }
                confirmText="Delete"
                cancelText="Cancel"
            />
        </header>
    );
}