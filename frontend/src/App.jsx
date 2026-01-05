import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css';
import LoginPage from './pages/LoginPage'
import MainPage from './pages/MainPage'
import RocketSimPage from './pages/RocketSimPage'
import RocketLaunchPage from './pages/RocketLaunchPage'
import SatellitePage from './pages/SatellitePage'
import StatisticsPage from './pages/StatisticsPage';
import HistoryPage from './pages/HistoryPage';
import TheoryPage from './pages/TheoryPage';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/main" element={<MainPage />} />
                <Route path="/launch" element={<RocketLaunchPage />} />
                <Route path="/sim" element={<RocketSimPage />} />
                <Route path="/satellite" element={<SatellitePage />} /> 
                <Route path="/statistics" element={<StatisticsPage />} /> 
                <Route path="/history" element={<HistoryPage />} /> 
                 <Route path="/theory" element={<TheoryPage />} /> 
            </Routes>
        </Router>
    )
}

export default App