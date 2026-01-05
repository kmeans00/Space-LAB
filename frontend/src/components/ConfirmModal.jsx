import { useEffect } from 'react';
import '../css/confirmModal.css';

/**
 확인 모달 공통 컴포넌트

 Props:
 - visible (bool): 모달 보이기 여부
 - onClose (func): 닫기 버튼 또는 배경 클릭 시 실행할 함수
 - onConfirm (func): 확인 버튼 클릭 시 실행할 함수
 - description (string): 모달 설명 문구
 - confirmText (string): 확인 버튼 텍스트 (기본: "확인")
 - cancelText (string): 취소 버튼 텍스트 (기본: "취소")
 */
export default function ConfirmModal({
                                         visible,
                                         onClose,
                                         onConfirm,
                                         description = "모달 설명 문구를 입력하세요.",
                                         confirmText = "확인",
                                         cancelText
                                     }) {
    // ESC 키 누르면 닫히도록 처리
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEsc);
        return () => document.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!visible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box fade-in" onClick={(e) => e.stopPropagation()}>
                <p>
                    {description.split('\n').map((line, idx) => (
                        <span key={idx}>
                            {line}
                            <br />
                        </span>
                    ))}
                </p>
                <div className="modal-buttons">
                    <button className="confirm-btn" onClick={onConfirm}>{confirmText}</button>
                    {cancelText && (
                        <button className="cancel-btn" onClick={onClose}>{cancelText}</button>
                    )}
                </div>
            </div>
        </div>
    );
}