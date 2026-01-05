import React, { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import '../css/resultReport.css'
import { API_BASE_URL } from '../config/api'

export default function ResultReport({ status, resultData, onClose }) {
  const [inputData, setInputData] = useState(null)
  const [engineData, setEngineData] = useState(null)
  const [graphData, setGraphData] = useState([])
  const isSuccess = status === 'completed'
  const navigate = useNavigate()

  useEffect(() => {
    axios.get('/api/rocket/session')
      .then(res => setInputData(res.data))
      .catch(err => console.error("Failed to load rocket data:", err))

    axios.get('/api/engine/session')
      .then(res => setEngineData(res.data))
      .catch(err => console.error("Failed to load engine data:", err))
  }, [])

  useEffect(() => {
    if (!engineData || !engineData.filePath || engineData.finalStatus === 'failed') return

    fetch(`${API_BASE_URL}${engineData.filePath}`)
      .then(res => res.text())
      .then(text => {
        const cleaned = text.replace(/:Infinity/g, ':null')
        const json = JSON.parse(cleaned)

        const formatted = json.map(entry => ({
          time: entry.time ?? entry.timestamp ?? 0,
          altitude: entry.altitude ?? 0,
          fuelRemaining: entry.fuelRemaining ?? 0,
          dragForce: entry.dragForce ?? 0,
        }))

        const maxTime = Math.floor(Math.max(...formatted.map(d => d.time || 0)))
        const interval = maxTime / 25

        const sampled = []
        for (let i = 0; i < 25; i++) {
          const start = i * interval
          const end = (i + 1) * interval
          const segment = formatted.filter(d => d.time >= start && d.time < end)
          if (segment.length > 0) sampled.push(segment[0])
        }

        setGraphData(sampled)
      })
      .catch(err => {
        console.error("Failed to load log data:", err)
      })
  }, [engineData])

  const format = (num) => Number(num).toLocaleString()

  const handleGoToOrbit = () => {
    navigate('/satellite', {
      state: {
        orbit: resultData.finalOrbitRegion,
        x: resultData.finalPosX,
        y: resultData.finalPosY,
        z: resultData.finalPosZ
      }
    })
  }

  if (!inputData || !engineData) return null

  return (
    <div className="result-report-wrapper">
      <div className="result-report-backdrop"></div>

      <div className="result-report-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">🚀 Simulation Report</h2>
        <p
          className="modal-status"
          style={{
            color: engineData.finalStatus === 'completed' ? '#32ff7e' : 'tomato'
          }}
        >
          Status: {engineData.finalStatus}
        </p>

        <div className="modal-info-row">
          <section className="result-section half">
            <h3>📝 Input Summary</h3>
            <ul>
              <li>Rocket Model: {inputData.rocketModel}</li>
              <li>Satellite Name: {inputData.orbitName}</li>
              <li>Stage 1 Thrust: {inputData.s1Thrust} kN / Burn Time: {inputData.s1Burntime} s</li>
              <li>Stage 2 Thrust: {inputData.s2Thrust} kN / Burn Time: {inputData.s2Burntime} s</li>
              <li>Fuel: {inputData.fuelType}, Stage 1: {format(inputData.s1Fuel)} kg, Stage 2: {format(inputData.s2Fuel)} kg</li>
              <li>Satellite Mass: {inputData.satMass} kg</li>
              <li>Launch Site: {inputData.lcSite}</li>
              <li>Launch Angle: {inputData.lcAngle}°</li>
              <li>Weather: {inputData.temperature} ℃, Wind: {inputData.windDegree}° / {inputData.windVel} mph</li>
            </ul>
          </section>

          <section className="result-section half">
            <h3>📈 Simulation Result</h3>
            <ul>
              <li>Orbit Region: {engineData.finalOrbitRegion}</li>
              <li>Semi-Major Axis: {format(engineData.semiMajorAxis)} m</li>
              <li>
                Eccentricity: {engineData.eccentricity != null
                  ? engineData.eccentricity.toFixed(4)
                  : 'N/A'}
              </li>
              <li>Final Altitude: {format(engineData.finalAltitude)} m</li>
              <li>Final Velocity: {format(engineData.finalVelocity)} m/s</li>
            </ul>
          </section>
        </div>

        {engineData.finalStatus === 'completed' && (
          <section className="result-section full">
            <h3>📊 Altitude vs Time</h3>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <LineChart data={graphData}>
                  <XAxis dataKey="time" tickFormatter={v => Math.floor(v)} domain={['auto', 'auto']} tickCount={6} />
                  <YAxis tickFormatter={v => Math.floor(v)} width={80} />
                  <Tooltip />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="altitude" stroke="#00bfff" strokeWidth={1}
                    dot={{ r: 3, stroke: '#00bfff', strokeWidth: 1, fill: 'white' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <h3>⛽ Fuel Remaining vs Time</h3>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <LineChart data={graphData}>
                  <XAxis dataKey="time" tickFormatter={v => Math.floor(v)} domain={['auto', 'auto']} tickCount={6} />
                  <YAxis tickFormatter={v => Math.floor(v)} width={80} />
                  <Tooltip />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="fuelRemaining" stroke="#ffa500" strokeWidth={1}
                    dot={{ r: 3, stroke: '#ffa500', strokeWidth: 1, fill: 'white' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <h3>💨 Drag Force vs Time</h3>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <LineChart data={graphData}>
                  <XAxis dataKey="time" tickFormatter={v => Math.floor(v)} domain={['auto', 'auto']} tickCount={6} />
                  <YAxis tickFormatter={v => Math.floor(v)} width={80} domain={[0, 'auto']} tickCount={6} minTickGap={10} />
                  <Tooltip />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="dragForce" stroke="#ff4500" strokeWidth={1}
                    dot={{ r: 3, stroke: '#ff4500', strokeWidth: 1, fill: 'white' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

      <div className="result-button-group">
        <button onClick={onClose} className="result-button close">
          Close
        </button>
        <button
          onClick={() => {
            onClose();           // 모달 닫기
            navigate('/main');   // 메인으로 이동
          }}
          className="result-button home"
        >
          Home
        </button>

      </div>


      </div>
    </div>
  )
}
