import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import ResultReport from '../components/ResultReport2'; // 모달 컴포넌트 import
import '../css/history.css';
import { API_BASE_URL } from '../config/api'

export default function HistoryPage() {
  const [historyList, setHistoryList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const location = useLocation();
  const [title, setTitle] = useState('🚀 My Records');

  // 모달 관련 상태 추가
  const [showModal, setShowModal] = useState(false);
  const [selectedSimId, setSelectedSimId] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const isAllMode = params.get('mode') === 'all';

    const url = isAllMode
        ? `${API_BASE_URL}/api/statistics/allhistory`
        : `${API_BASE_URL}/api/statistics/userhistory`;

    setTitle(isAllMode ? '🚀 All USER RECORDS' : '🚀 MY RECORDS');

    fetch(url, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
      })
      .then((data) => {
        console.log('🚀 Rocket Launch History:', data);
        setHistoryList(data.slice(0, 100));
      })
      .catch((err) => {
        console.error('❌ Error:', err);
      });
  }, [location.search]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(historyList.length / itemsPerPage);
  const pagedItems = historyList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // 행 클릭 시 모달 열기 (simId 전달)
  const handleRowClick = (simId) => {
    setSelectedSimId(simId);
    setShowModal(true);
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSimId(null);
  };

  return (
    <div className="statistics-wrapper">
      <Header />

      <div className="history-content">
        <h2 style={{ color: 'white' }}>{title}</h2>
        <table>
          <thead>
            <tr>
              <th>User Name</th>
              <th>Rocket Model</th>
              <th>Launch Site</th>
              <th>Orbit</th>
              <th>Status</th>
              <th>Launch Time</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((item, index) => (
              <tr
                key={index}
                style={{ cursor: 'pointer' }}
                onClick={() => handleRowClick(item.simId)} // simId를 넘겨줌
              >
                <td>{item.userName}</td>
                <td>{item.rocketModel || '-'}</td>
                <td>{item.lcSite}</td>
                <td>{item.finalOrbitRegion}</td>
                <td
                  className={
                    item.finalStatus === 'completed'
                      ? 'success'
                      : item.finalStatus === 'failed'
                      ? 'fail'
                      : 'fail'
                  }
                >
                  {item.finalStatus}
                </td>
                <td>
                  {new Date(item.createdDt).toLocaleString('en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 페이지 네비게이션 */}
        <div className="pagination">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? 'active' : ''}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* 모달 렌더링 */}
      {showModal && (
        <ResultReport simId={selectedSimId} onClose={handleCloseModal} />
      )}
    </div>
  );
}
