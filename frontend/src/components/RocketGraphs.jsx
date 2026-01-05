import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useState } from 'react'

export default function RocketGraphs({ graphData }) {
    const [visible, setVisible] = useState(true)

    return (
        <div style={{
            position: 'absolute',
            top: 10,
            left: 10,
            width: '360px',
            zIndex: 100
        }}>
            {/* 그래프 전체 ON/OFF 버튼 */}
            <button
                onClick={() => setVisible(!visible)}
                style={{
                    padding: '6px 12px',
                    background: visible ? '#22c55e' : '#ef4444',
                    color: 'white',
                    fontWeight: 'bold',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    marginBottom: '4px'
                }}
            >
                {visible ? 'Hide Graphs' : 'Show Graphs'}
            </button>

            {/* 🔄 렌더는 유지, 보이기만 제어 */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    opacity: visible ? 1 : 0,
                    transition: 'opacity 0.3s ease',
                    pointerEvents: visible ? 'auto' : 'none'
                }}
            >
                <GraphBox
                    title="Altitude vs Time"
                    data={graphData}
                    dataKey="altitude"
                    color="#00cfff"
                    unit="km"
                />
                <GraphBox
                    title="Fuel Remaining vs Time"
                    data={graphData}
                    dataKey="fuel"
                    color="#ff9900"
                    unit="kg"
                />
                <GraphBox
                    title="Drag Force vs Time"
                    data={graphData}
                    dataKey="drag"
                    color="#ff4444"
                    unit="N"
                />
            </div>
        </div>
    )
}

function GraphBox({ title, data, dataKey, color, unit }) {
    return (
        <div style={{
            background: 'rgba(0, 0, 0, 0.6)',
            padding: '12px',
            borderRadius: '12px',
            border: '1px solid #1e293b',
            boxShadow: '0 0 12px rgba(0, 0, 0, 0.8)'
        }}>
            <h4 style={{ color: 'white', marginBottom: '2px', fontFamily: 'monospace' }}>{title}</h4>
            <ResponsiveContainer width="100%" height={160}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis
                        dataKey="time"
                        domain={[0, 'dataMax']}
                        stroke="#ccc"
                        tick={{ fill: 'white', fontSize: 11 }}
                        label={{ value: 'Time (s)', fill: 'white', fontSize: 12, dy: 10 }}
                        interval={0}
                        tickFormatter={(tick) => (tick % 5 === 0 ? tick : '')}
                    />

                    <YAxis
                        stroke="#ccc"
                        tick={{ fill: 'white', fontSize: 11 }}
                        label={{
                            value: unit,
                            angle: -90,
                            position: 'insideLeft',
                            fill: 'white',
                            fontSize: 12,
                            dx: -10
                        }}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: 'white' }}
                        labelStyle={{ color: '#93c5fd' }}
                        formatter={(value) => [`${value}`, `${dataKey}`]}
                    />
                    <Line
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={2}
                        dot={{ r: 3, stroke: '#fff', strokeWidth: 1, fill: color }}
                        activeDot={{ r: 5 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}
