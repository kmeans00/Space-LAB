// React 기본 Hook
import { useState, useEffect } from 'react'

// 스타일 파일 (Vanilla CSS 방식)
import '../css/rocketLaunch.css'
import ResultReport from '../components/ResultReport.jsx' 
import { API_BASE_URL } from '../config/api'

export default function LaunchSimulator() {
    const getToday = () => {
        const today = new Date()
        const yyyy = today.getFullYear()
        const mm = String(today.getMonth() + 1).padStart(2, '0')
        const dd = String(today.getDate()).padStart(2, '0')
        return `${yyyy}-${mm}-${dd}`
    }

    const [launchSite, setLaunchSite] = useState('Kennedy Space Center')
    const [launchDate] = useState(getToday())
    const [weather, setWeather] = useState({ condition: 'Clear', temp: 0 })
    const [wind, setWind] = useState({ direction: 0, speed: 0 })
    const [gust, setGust] = useState(0)

    const [stage1, setStage1] = useState({ thrust: '0', burn: '0', fuel: '0' })
    const [stage2, setStage2] = useState({ thrust: '0', burn: '0', fuel: '0' })
    const [satelliteMassInput, setSatelliteMassInput] = useState('0')
    const [satelliteMass, setSatelliteMass] = useState(0)
    const [fuelType, setFuelType] = useState('liquid')
    const [rocketModel, setrocketModel] = useState('')
    const [orbitName, setorbitName] = useState('')

    const [missingFields, setMissingFields] = useState([])
    const [showWarningModal, setShowWarningModal] = useState(false)

    const [engineFinalStatus, setEngineFinalStatus] = useState(null)
    const [engineResultData, setEngineResultData] = useState(null)
    const [showResultModal, setShowResultModal] = useState(false)


    const siteCoords = {
        'Kennedy Space Center': { lat: 28.539, lon: -80.672 },
        'Guiana Space Center': { lat: 5.2360, lon: -52.7680 },
        'Naro Space Center': { lat: 34.4314, lon: 127.5295 }
    }

    const fetchWeather = async (site) => {
        const coords = siteCoords[site]
        const url = `${API_BASE_URL}/api/weather?lat=${coords.lat}&lon=${coords.lon}`

        try {
            const res = await fetch(url)
            const data = await res.json()
            const temp = data.tempC
            const windDeg = data.windDirection
            const gustVal = data.gustSpeed
            setWeather(prev => ({ ...prev, temp }))
            setWind(prev => ({ ...prev, direction: windDeg }))
            setGust(gustVal)
        } catch (error) {
            console.error('❌ 날씨 데이터를 불러오는 데 실패했습니다:', error)
        }
    }

    /* 사용자가 값을 입력안하면 모달 띄우는 코드 */
    const validateInputs = () => {
        const missing = []

        if (!rocketModel.trim()) missing.push('Rocket Name')
        if (!orbitName.trim()) missing.push('Satellite Name')
        if (!stage1.thrust || Number(stage1.thrust) <= 0) missing.push('1st-Stage Thrust')
        if (!stage1.burn || Number(stage1.burn) <= 0) missing.push('1st-Stage Burn Time')
        if (!stage2.thrust || Number(stage2.thrust) <= 0) missing.push('2nd-Stage Thrust')
        if (!stage2.burn || Number(stage2.burn) <= 0) missing.push('2nd-Stage Burn Time')
        if (!stage1.fuel || Number(stage1.fuel) <= 0) missing.push('1st-Stage Fuel')
        if (!stage2.fuel || Number(stage2.fuel) <= 0) missing.push('2nd-Stage Fuel')
        if (!satelliteMassInput || Number(satelliteMassInput) <= 0) missing.push('Satellite Mass')

        return missing
        }


    const sendSimulationRequest = async () => {
  const missing = validateInputs()

  if (missing.length > 0) {
    setMissingFields(missing)
    setShowWarningModal(true)
    return
  }

  const coords = siteCoords[launchSite]

  const payload = {
    rocketModel: rocketModel,
    s1Thrust: Number(stage1.thrust) || 0,
    s1Burntime: Number(stage1.burn) || 0,
    s2Thrust: Number(stage2.thrust) || 0,
    s2Burntime: Number(stage2.burn) || 0,
    satMass: Number(satelliteMassInput) || 0,
    fuelType: fuelType === 'solid' ? 'Solid' : 'Liquid',
    s1Fuel: Number(stage1.fuel) || 0,
    s2Fuel: Number(stage2.fuel) || 0,
    lcSite: launchSite,
    lcLatitude: coords.lat,
    lcLongtitude: coords.lon,
    lcAngle: 90,
    launchAzimuth: 90,
    dragCoefficient: 0.23,
    frontalArea: 6.2,
    simResult: "pending",
    simDt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    weather: weather.condition || 'Clear',
    temperature: weather.temp,
    windVel: gust,
    windDir: wind.direction,
    orbitName: orbitName
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/rocket/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      credentials: 'include'
    })

    if (!response.ok) {
      const errorMessage = await response.text()
      throw new Error(errorMessage)
    }

    const result = await response.text()
    console.log("🚀 시뮬레이션 결과:", result)

    localStorage.setItem("simulationLogPath", result)

    // ✅ 여기가 핵심! 시뮬레이션 상태 확인
    const engineRes = await fetch(`${API_BASE_URL}/api/engine/result?path=${encodeURIComponent(result)}`)
    const engineData = await engineRes.json()

    if (engineData.finalStatus === 'completed') {
      window.location.href = "/sim"
    } else {
      // ❌ 실패일 경우 모달에 상태 전달
      setEngineResultData(engineData)
      setEngineFinalStatus(engineData.finalStatus)
      setShowResultModal(true)
    }

  } catch (err) {
    console.error("❌ 시뮬레이션 요청 실패:", err)
    alert("⚠️ 시뮬레이션 요청 중 오류 발생: " + err.message)
  }
}


    useEffect(() => {
        fetchWeather(launchSite)
    }, [launchSite])

    const handleInputChange = (e, setter, key = null, prevState = null) => {
        const value = e.target.value
        if (prevState && key) {
            setter({ ...prevState, [key]: value })
        } else {
            setter(value)
        }
    }

    const handleFocus = (value, setter) => {
        if (value === '0') setter('')
    }

    const handleBlur = (value, setter, stateSetter) => {
        const num = Number(value)
        if (value.trim() === '' || isNaN(num)) {
            setter('0')
            stateSetter(0)
        } else {
            setter(String(num))
            stateSetter(num)
        }
    }

    return (
        <div className="launch-bg full-screen">
            <div className="launch-window">
                <div className="launch-header">
                    <button className="back-button" onClick={() => window.location.href = '/main'}>←</button>
                    <h1 className="launch-title-bar">LAUNCH SIMULATOR</h1>
                </div>

                <div className="launch-container">
                    <div className="launch-grid">
                    <div className="launch-section">
                            <h2 className="section-title">ROCKET SETTINGS</h2>
                            <label>Rocket Name
                                <input
                                    type="text"
                                    placeholder="Enter rocket name"
                                    value={rocketModel}
                                    onChange={(e) => setrocketModel(e.target.value)}
                                />
                            </label>

                            {/* ➕ 위성 이름 입력 */}
                            <label>Satellite Name
                                <input
                                    type="text"
                                    placeholder="Enter satellite name"
                                    value={orbitName}
                                    onChange={(e) => setorbitName(e.target.value)}
                                />
                            </label>
                            <label>1st-Stage Thrust
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage1.thrust}
                                        onFocus={() => handleFocus(stage1.thrust, val => setStage1({ ...stage1, thrust: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage1({ ...stage1, thrust: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage1, 'thrust', stage1)}
                                    />
                                    <span className="unit">kN</span>
                                </div>
                            </label>
                            <label>1st-Stage Burn Time
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage1.burn}
                                        onFocus={() => handleFocus(stage1.burn, val => setStage1({ ...stage1, burn: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage1({ ...stage1, burn: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage1, 'burn', stage1)}
                                    />
                                    <span className="unit">s</span>
                                </div>
                            </label>
                            <label>2nd-Stage Thrust
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage2.thrust}
                                        onFocus={() => handleFocus(stage2.thrust, val => setStage2({ ...stage2, thrust: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage2({ ...stage2, thrust: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage2, 'thrust', stage2)}
                                    />
                                    <span className="unit">kN</span>
                                </div>
                            </label>
                            <label>2nd-Stage Burn Time
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage2.burn}
                                        onFocus={() => handleFocus(stage2.burn, val => setStage2({ ...stage2, burn: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage2({ ...stage2, burn: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage2, 'burn', stage2)}
                                    />
                                    <span className="unit">s</span>
                                </div>
                            </label>
                            <label>Satellite Mass
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={satelliteMassInput}
                                        onFocus={() => handleFocus(satelliteMassInput, setSatelliteMassInput)}
                                        onChange={e => setSatelliteMassInput(e.target.value)}
                                        onBlur={() => handleBlur(satelliteMassInput, setSatelliteMassInput, setSatelliteMass)}
                                    />
                                    <span className="unit">kg</span>
                                </div>
                            </label>
                        </div>

                        <div className="launch-section">
                            <h2 className="section-title">FUEL SETTINGS</h2>
                            <label>Fuel Type
                                <div className="inline-radio">
                                    <div className="radio-toggle-group">
                                        <button type="button" className={`radio-toggle ${fuelType === 'solid' ? 'active' : ''}`} onClick={() => setFuelType('solid')}>Solid</button>
                                        <button type="button" className={`radio-toggle ${fuelType === 'liquid' ? 'active' : ''}`} onClick={() => setFuelType('liquid')}>Liquid</button>
                                    </div>
                                </div>
                            </label>
                            <label>1st-Stage Fuel Mass
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage1.fuel}
                                        onFocus={() => handleFocus(stage1.fuel, val => setStage1({ ...stage1, fuel: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage1({ ...stage1, fuel: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage1, 'fuel', stage1)}
                                    />
                                    <span className="unit">kg</span>
                                </div>
                            </label>
                            <label>2nd-Stage Fuel Mass
                                <div className="inline">
                                    <input
                                        type="number"
                                        value={stage2.fuel}
                                        onFocus={() => handleFocus(stage2.fuel, val => setStage2({ ...stage2, fuel: val }))}
                                        onBlur={e => handleBlur(e.target.value, val => setStage2({ ...stage2, fuel: val }), () => {})}
                                        onChange={e => handleInputChange(e, setStage2, 'fuel', stage2)}
                                    />
                                    <span className="unit">kg</span>
                                </div>
                            </label>
                        </div>

                        <div className="launch-section">
                            <h2 className="section-title">LAUNCH CONDITIONS</h2>
                            <label>Launch Site
                                <select value={launchSite} onChange={e => setLaunchSite(e.target.value)}>
                                    <option>Kennedy Space Center</option>
                                    <option>Guiana Space Center</option>
                                    <option>Naro Space Center</option>
                                </select>
                            </label>
                            <label>Launch Date
                                <input type="date" value={launchDate} readOnly />
                            </label>
                            <label>Weather Temperature
                                <div className="inline">
                                    <input type="number" value={weather.temp} readOnly /> <span className="unit">°C</span>
                                </div>
                            </label>
                            <label>Wind Condition
                                <div className="inline">
                                    <input type="number" value={wind.direction} readOnly /> <span className="unit">°</span>
                                    <input type="number" value={gust} readOnly /> <span className="unit">mph</span>
                                </div>
                            </label>
                            <label>Launch Angle
                                <div className="inline">
                                    <input type="number" value={90} readOnly />
                                    <span className="unit">°</span>
                                </div>
                            </label>
                            <div className="launch-button-inline">
                                <button className="launch-button" onClick={sendSimulationRequest}>START LAUNCH</button>
                            </div>
                        </div>

                    </div>
                </div>
                
            </div>
                      {showWarningModal && (
                            <div className="modal-backdrop">
                                <div className="modal">
                                <h2>⚠️ Required Fields Missing</h2>
                                <ul>
                                    {missingFields.map((field, idx) => (
                                    <li key={idx}> {field}</li>
                                    ))}
                                </ul>
                                <button onClick={() => setShowWarningModal(false)}>OK</button>
                                </div>
                            </div>
                        )}
                        {showResultModal && engineResultData && (
                            <ResultReport
                                status={engineFinalStatus}
                                resultData={engineResultData}
                                onClose={() => {
                                setShowResultModal(false)
                                setEngineFinalStatus(null)
                                setEngineResultData(null)
                                }}
                            />
                        )}

        </div>
    )
}