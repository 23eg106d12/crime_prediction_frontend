import { useState, useCallback, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine, CartesianGrid } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    return (
      <div className="glass-tooltip" style={{ background: 'rgba(255,255,255,0.95)', padding: '10px', borderRadius: '8px', border: '1px solid #D8C3A5' }}>
        <p style={{ margin: 0, color: '#5A3E36' }}>Calculated Risk: <span style={{ fontWeight: 'bold' }}>{value}%</span></p>
      </div>
    );
  }
  return null;
};

export default function PredictionDashboard() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [isOffline, setIsOffline] = useState(false);
  
  const [formData, setFormData] = useState({
    latitude: 41.8781,
    longitude: -87.6298,
    timeInput: '9:30',
    timePeriod: 'PM',
    month_of_year: 7,
    is_weekend: 'Yes',
    is_payday: 1,
    season: 3,
    area_type_encoded: 150,
    district_encoded: 1
  });

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/dashboard/alerts');
      if (!response.ok) throw new Error("Backend error");
      const data = await response.json();
      setRecentAlerts(data);
      setIsOffline(false);
    } catch { 
      setIsOffline(true);
    }
  }, []);

  useEffect(() => {
    const initializeDashboard = async () => {
      await fetchAlerts();
    };
    initializeDashboard();
  }, [fetchAlerts]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const runRiskAnalysis = async (e) => {
    e.preventDefault();
    setLoading(true);

    let parsedHour; 
    
    try {
      const [hourStr, minStr] = formData.timeInput.split(':');
      let h = parseInt(hourStr) || 0;
      const m = parseInt(minStr) || 0;

      if (formData.timePeriod === 'PM' && h < 12) h += 12;
      if (formData.timePeriod === 'AM' && h === 12) h = 0;
      if (m > 30) h += 1;
      parsedHour = h % 24; 
    } catch { 
      parsedHour = 12; 
    }

    const mlPayload = {
      ...formData,
      hour_of_day: parsedHour,
      is_weekend: formData.is_weekend === 'Yes' ? 1 : 0,
      district_encoded: Number(formData.district_encoded),
      area_type_encoded: Number(formData.area_type_encoded)
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mlPayload) 
      });
      
      if (!response.ok) throw new Error("API Offline");
      
      const data = await response.json();
      setPrediction(data);
      setIsOffline(false);
      
      if (data.is_high_risk_alert) {
        fetchAlerts();
      }
    } catch { 
      setIsOffline(true);
      
      let mockRisk = 15;
      if (mlPayload.hour_of_day >= 22 || mlPayload.hour_of_day <= 4) mockRisk += 35;
      if (mlPayload.is_weekend === 1) mockRisk += 15;
      if (mlPayload.is_payday === 1) mockRisk += 20;
      if (mlPayload.area_type_encoded > 100) mockRisk += 14;
      if (mockRisk > 99) mockRisk = 99.8;

      const isHighRisk = mockRisk >= 70;

      setTimeout(() => { 
        setPrediction({
          risk_probability: Number(mockRisk.toFixed(2)),
          is_high_risk_alert: isHighRisk,
          message: "Offline Mode Active"
        });
        setLoading(false);
      }, 600);
      return; 
    }
    setLoading(false);
  };

  const chartData = [
    { name: 'Risk Probability', value: prediction ? prediction.risk_probability : 0 }
  ];

  return (
    <div className="liquid-container">
      <div className="liquid-header" style={{ marginBottom: '3vh', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '2rem', letterSpacing: '-0.5px', color: '#5A3E36' }}>Command Dashboard</h1>
        {isOffline && <span className="offline-badge" style={{ background: '#D8C3A5', color: '#5A3E36', padding: '6px 14px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold', border: '1px solid #5A3E36' }}>Offline Mode</span>}
      </div>
      
      <div className="liquid-grid">
        <div className="glass-panel">
          <h2>Parameters</h2>
          <form onSubmit={runRiskAnalysis}>
            
            <div className="form-group">
              <label>Time of Incident</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  name="timeInput" 
                  value={formData.timeInput} 
                  onChange={handleInputChange} 
                  placeholder="e.g. 9:30"
                  style={{ flex: 2 }}
                />
                <div style={{ flex: 1 }}>
                  <select name="timePeriod" value={formData.timePeriod} onChange={handleInputChange}>
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>District Code</label>
              <input type="number" name="district_encoded" value={formData.district_encoded} onChange={handleInputChange} />
            </div>

            <div className="form-group">
              <label>Area Code</label>
              <input type="number" name="area_type_encoded" value={formData.area_type_encoded} onChange={handleInputChange} min="0" max="150" />
            </div>

            <div className="form-group">
              <label>Is it a Weekend?</label>
              <select name="is_weekend" value={formData.is_weekend} onChange={handleInputChange}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            
            <button type="submit" className="liquid-btn" disabled={loading} style={{ marginTop: '2vh' }}>
              {loading ? "Analyzing..." : "Analyze Threat"}
            </button>
          </form>

          {prediction && (
            <div className={`prediction-result ${prediction.is_high_risk_alert ? 'high-risk' : 'routine'}`}>
              <h3>{prediction.is_high_risk_alert ? "High Risk" : "Routine"}</h3>
              <div className="prediction-prob">{prediction.risk_probability}%</div>
              
              <p style={{ marginTop: '1.5vh', fontSize: '0.9rem', lineHeight: '1.5', opacity: 0.9, fontWeight: '500' }}>
                {prediction.is_high_risk_alert 
                  ? `Alert: Elevated threat matrix detected in Area ${formData.area_type_encoded} at ${formData.timeInput} ${formData.timePeriod}. Immediate tactical patrol deployment is highly recommended.`
                  : `Based on current intelligence for Area ${formData.area_type_encoded} at ${formData.timeInput} ${formData.timePeriod}, No immediate tactical patrol is required.`
                }
              </p>
            </div>
          )}
        </div>

        <div className="liquid-column-right">
          <div className="glass-panel">
            <h2>Confidence Matrix</h2>
            <div className="chart-container">
              {prediction ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    {/* Updated to Warm Beige Grid Lines */}
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(216, 195, 165, 0.6)" vertical={false} />
                    <XAxis dataKey="name" stroke="#7A635C" tick={{fill: '#7A635C'}} />
                    <YAxis type="number" domain={[0, 100]} stroke="#7A635C" tick={{fill: '#7A635C'}} unit="%" />
                    <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
                    {/* Updated to Earthy Rust Red for Threshold */}
                    <ReferenceLine y={70} stroke="#B45342" strokeDasharray="3 3" label={{ position: 'top', value: 'Threshold', fill: '#B45342', fontSize: 12 }} />
                    <Bar dataKey="value" barSize={80} radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.value >= 70 ? '#B45342' : '#688059'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">Awaiting parameters...</div>
              )}
            </div>
          </div>

          <div className="glass-panel">
            <h2>Live Feed</h2>
            {recentAlerts.length === 0 ? (
              <div className="empty-state">No recent alerts.</div>
            ) : (
              <ul className="feed-list">
                {recentAlerts.map((alert, index) => (
                  <li key={index} className="feed-item">
                    <div className="feed-meta">
                      <span className="feed-title" style={{ color: '#B45342', fontWeight: 'bold' }}>Alert #{alert.id}</span>
                      <span className="feed-desc">Dist: {alert.district_encoded} | Area: {alert.area_type_encoded}</span>
                    </div>
                    {/* Updated to Earthy Rust Red */}
                    <div className="feed-prob" style={{ background: 'rgba(180, 83, 66, 0.1)', color: '#B45342', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid rgba(180, 83, 66, 0.2)' }}>
                      {(alert.risk_probability * 100).toFixed(1)}%
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}