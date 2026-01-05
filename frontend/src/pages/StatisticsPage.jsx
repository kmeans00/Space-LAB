import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import Header from '../components/Header';

import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';

import '../css/statisctics.css';

const tabLabels = [
  'Success Rate by Launch Pad',
  'Top User by Success Rate',
  'Orbit-Based Statistics',
];

const COLORS = ['#f48fb1', '#ce93d8', '#ffcc80', '#80cbc4', '#ffab91', '#a5d6a7'];

const COLOR_MAP = {
  'Guiana Space Center': '#80cbc4',   // 세련된 민트/에메랄드
  'Kennedy Space Center': '#f48fb1',  // 핑크 (화사하고 주목도 높음)
  'Naro Space Center': '#ce93d8',     // 라벤더 퍼플 (보라 배경과 잘 어울림)
  'LEO': '#a5d6a7',                   // 그린민트 느낌 (자연스럽고 부드러움)
  'MEO': '#ffcc80',                  // 따뜻한 연주황 (중간 강조)
  'GEO': '#ffab91'                   // 살구빛 (강조/완성 느낌)
};


export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [mode, setMode] = useState('week');

  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [orbitDayData, setOrbitDayData] = useState([]);
  const [orbitWeekData, setOrbitWeekData] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    if (activeTab === 0) {
      if (mode === 'day' && dailyData.length === 0) {
        fetch('/api/statistics/lpsuccess/daily').then(res => res.json()).then(setDailyData);
      }
      if (mode === 'week' && weeklyData.length === 0) {
        fetch('/api/statistics/lpsuccess/weekly').then(res => res.json()).then(setWeeklyData);
      }
    }
    if (activeTab === 1) {
        const url =
        mode === 'day'
            ? '/api/statistics/userstats/day'
            : mode === 'week'
            ? '/api/statistics/userstats/week'
            : '/api/statistics/userstats'; // total
        fetch(url)
        .then(res => res.json())
        .then(data => {
            console.log('🔥 [Top Users 응답]', data);
            setTopUsers(data);
        });
    }
    if (activeTab === 2) {
      if (mode === 'day' && orbitDayData.length === 0) {
        fetch('/api/statistics/orbit/day').then(res => res.json()).then(setOrbitDayData);
      }
      if (mode === 'week' && orbitWeekData.length === 0) {
        fetch('/api/statistics/orbit/week').then(res => res.json()).then(setOrbitWeekData);
      }
    }
  }, [mode, activeTab]);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: 'black', color: 'white', padding: 8, borderRadius: 4 }}>
          <strong>{payload[0].payload.name}</strong>: {payload[0].value}
        </div>
      );
    }
    return null;
  };

  const renderChart = (data, title) => {
    const sortedData = [...data].sort((a, b) => a.name.localeCompare(b.name));
    return (
      <div className="chart-section">
        <div className="chart-box">
          <h3>{title} (Pie)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={sortedData} dataKey="value" nameKey="name" outerRadius={100} label>
                {sortedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLOR_MAP[entry.name] || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box">
          <h3>{title} (Bar)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sortedData}>
              <XAxis dataKey="name" tick={false} />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value">
                {sortedData.map((entry, index) => (
                  <Cell key={`bar-cell-${index}`} fill={COLOR_MAP[entry.name] || COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-legend">
          <div className="legend-items">
            {sortedData.map((item, index) => (
              <div key={index} className="legend-item">
                <span className="legend-color" style={{ backgroundColor: COLOR_MAP[item.name] || COLORS[index % COLORS.length] }}></span>
                <span className="legend-label">{item.name}</span>
              </div>
            ))}
          </div>
          <div className="toggle-switch">
            <input
              type="checkbox"
              id="toggle"
              checked={mode === 'week'}
              onChange={() => setMode(mode === 'day' ? 'week' : 'day')}
            />
            <label htmlFor="toggle" className="switch">
              <span className="text day">DAY</span>
              <span className="text week">WEEK</span>
              <span className="slider" />
            </label>
          </div>
        </div>
      </div>
    );
  };

  const renderTopUserStats = () => {
    const start = (currentPage - 1) * usersPerPage;
    const currentUsers = topUsers.slice(start, start + usersPerPage);
    const top3 = [...topUsers].slice(0, 3);
    const totalPages = Math.ceil(topUsers.length / usersPerPage);

    return (
      <div className="chart-section">
        <div className="chart-box" style={{ flex: 1 }}>
          <h3>Top Users by Success Rate (Table)</h3>
          <table>
            <thead>
              <tr>
                <th>순위</th>
                <th>유저 이름</th>
                <th>시도 횟수</th>
                <th>성공 횟수</th>
                <th>성공률 (%)</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.map((u, i) => (
                <tr key={u.user_name + i}>
                  <td>{start + i + 1}</td>
                  <td>{u.user_name}</td>
                  <td>{u.total_attempts}</td>
                  <td>{u.success_count}</td>
                  <td>{u.success_rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pagination">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={currentPage === i + 1 ? 'active-page' : ''}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-box" style={{ flex: 1 }}>
          <h3>Top 3 Users (Bar)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={top3}>
                <XAxis dataKey="user_name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total_attempts">
                    {top3.map((_, index) => (
                    <Cell
                        key={`bar-${index}`}
                        fill={
                        index === 0 ? '#FFD700' : // 금색
                        index === 1 ? '#C0C0C0' : // 은색
                        '#CD7F32'               // 동색
                        }
                    />
                    ))}
                </Bar>
            </BarChart>

          </ResponsiveContainer>
        </div>

        <div className="user-mode-toggle">
            <button
                className={mode === 'total' ? 'active' : ''}
                onClick={() => setMode('total')}
            >
                전체 보기
            </button>
            <button
                className={mode === 'day' ? 'active' : ''}
                onClick={() => setMode('day')}
            >
                일별 보기
            </button>
            <button
                className={mode === 'week' ? 'active' : ''}
                onClick={() => setMode('week')}
            >
                주별 보기
            </button>
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === 0) {
      const chartData = (mode === 'day' ? dailyData : weeklyData).map(item => ({
        name: item.launch_pad,
        value: item.success_count,
      }));
      return renderChart(chartData, `Success Count by Launch Pad - ${mode.toUpperCase()}`);
    }
    if (activeTab === 1) return renderTopUserStats();
    if (activeTab === 2) {
      const chartData = (mode === 'day' ? orbitDayData : orbitWeekData).map(item => ({
        name: item.orbit,
        value: item.orbit_count,
      }));
      return renderChart(chartData, `Orbit Count - ${mode.toUpperCase()}`);
    }
    return <div style={{ padding: 20 }}>📌 이 탭은 아직 준비 중입니다.</div>;
  };

  return (
    <div className="statistics-wrapper">
      <Header />
  
      <div className="statistics-modal">
        <div className="modal-header">
          <h2>📊 User Statistics</h2>
          <div className="tab-buttons">
            {tabLabels.map((label, i) => (
              <button
                key={i}
                className={`tab-button ${activeTab === i ? 'active' : ''}`}
                onClick={() => setActiveTab(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="modal-content">{renderTabContent()}</div>
      </div>
    </div>
  );
}