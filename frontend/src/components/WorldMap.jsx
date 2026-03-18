import { useMemo } from 'react';
import { ComposableMap, Geographies, Geography, Marker, Line } from 'react-simple-maps';
import { motion } from 'framer-motion';

const geoUrl = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json";

// Rough coordinates for demo countries: [longitude, latitude]
const COORDS = {
    'China': [104.1954, 35.8617],
    'USA': [-95.7129, 37.0902],
    'Germany': [10.4515, 51.1657],
    'UK': [-3.4360, 55.3781],
    'India': [78.9629, 20.5937],
    'UAE': [53.8478, 23.4241],
    'Brazil': [-51.9253, -14.2350],
    'France': [2.2137, 46.2276],
    'Japan': [138.2529, 36.2048],
    'Canada': [-106.3468, 56.1304],
    'Mexico': [-102.5528, 23.6345],
    'South Korea': [127.7669, 35.9078],
    'Netherlands': [5.2913, 52.1326],
    'Australia': [133.7751, -25.2744],
    'Singapore': [103.8198, 1.3521],
    'Nigeria': [8.6753, 9.0820],
    'Thailand': [100.9925, 15.8700]
};

export default function WorldMap({ results }) {
    // Aggregate critical containers by origin
    const markers = useMemo(() => {
        if (!results || results.length === 0) return [];

        const cmap = {};
        results.forEach(r => {
            if (r.Risk_Level === 'Critical' && r.Origin_Country && COORDS[r.Origin_Country]) {
                cmap[r.Origin_Country] = (cmap[r.Origin_Country] || 0) + 1;
            }
        });

        return Object.entries(cmap).map(([country, count]) => ({
            name: country,
            coordinates: COORDS[country],
            count
        }));
    }, [results]);

    // Max count for scaling markers
    const maxCount = Math.max(...markers.map(m => m.count), 1);

    return (
        <div style={{ width: '100%', height: 260, position: 'relative' }}>
            <ComposableMap
                projection="geoMercator"
                projectionConfig={{ scale: 80, center: [0, 30] }}
                style={{ width: '100%', height: '100%', outline: 'none' }}
            >
                <Geographies geography={geoUrl}>
                    {({ geographies }) =>
                        geographies.map((geo) => (
                            <Geography
                                key={geo.rsmKey}
                                geography={geo}
                                fill="rgba(255,255,255,0.06)"
                                stroke="rgba(255,255,255,0.15)"
                                strokeWidth={0.5}
                                style={{
                                    default: { outline: "none" },
                                    hover: { fill: "rgba(255,255,255,0.1)", outline: "none" },
                                    pressed: { outline: "none" }
                                }}
                            />
                        ))
                    }
                </Geographies>

                {markers.map(({ name, coordinates, count }) => {
                    // Calculate radius: base 5 + scale by count
                    const rad = 5 + (count / maxCount) * 12;

                    return (
                        <Marker key={name} coordinates={coordinates}>
                            <circle r={rad + 8} fill="rgba(239,68,68,0.2)" className="pulse-dot" />
                            <circle r={rad} fill="#ef4444" stroke="rgba(10,15,30,0.8)" strokeWidth={2} />
                            <text
                                textAnchor="middle"
                                y={-(rad + 4)}
                                style={{ fill: "#f87171", fontSize: 10, fontWeight: 700, pointerEvents: "none", textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}
                            >
                                {name} ({count})
                            </text>
                        </Marker>
                    );
                })}
            </ComposableMap>

            {/* Legend / Overlay info */}
            <div style={{ position: 'absolute', bottom: 0, left: 10, background: 'rgba(10,15,30,0.8)', padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
                    <span style={{ color: '#94a3b8', fontSize: 10, fontWeight: 600 }}>Critical Origins</span>
                </div>
            </div>
        </div>
    );
}
