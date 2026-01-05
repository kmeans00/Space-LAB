import { useEffect, useState, useRef } from 'react'
import { ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'

const LABELS = ['LEO', 'MEO', 'GEO']
const COLOR_MAP = {
    LEO: '#4db6ac',
    MEO: 'rgba(255,138,101,0.7)',
    GEO: '#9575cd',
}
const PHASE_OFFSET = [0, Math.PI / 2, Math.PI]

export default function GraphBackground() {
    const [data, setData] = useState(generateInitialData())
    const timeRef = useRef(0)

    useEffect(() => {
        let animationFrameId

        const animate = () => {
            timeRef.current += 0.005 // 천천히 흐르게
            const nextData = LABELS.map((label, i) => ({
                name: label,
                value: 40 + Math.sin(timeRef.current + PHASE_OFFSET[i]) * 10 // 범위: 30~50
            }))
            setData(nextData)
            animationFrameId = requestAnimationFrame(animate)
        }

        animationFrameId = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(animationFrameId)
    }, [])

    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                opacity: 0.4,
                pointerEvents: 'none',
                background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.06), transparent 80%)',
            }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 90, bottom: 20, left: 50, right: 50 }}
                    barSize={150}
                >
                    <Bar dataKey="value" isAnimationActive={false} radius={[10, 10, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLOR_MAP[entry.name]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

function generateInitialData() {
    return LABELS.map(label => ({
        name: label,
        value: 40
    }))
}