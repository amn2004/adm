import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

function parseNum(val) {
  if (val == null || val === '') return null;
  const n = parseFloat(String(val).trim());
  return isNaN(n) ? null : n;
}

function getComplianceRiskLabel(estimatedTons, receivedTons, hasPlan) {
  if (!hasPlan || receivedTons == null || String(receivedTons).trim() === '') {
    return 'No Compliance Data';
  }
  const est = parseNum(estimatedTons);
  const recv = parseNum(receivedTons);
  if (est == null || est <= 0) return 'No Compliance Data';
  const pct = recv / est;
  if (pct >= 1) return 'Compliant';
  if (pct >= 0.8) return 'Partial Compliance';
  if (pct >= 0.6) return 'Under-Reporting';
  return 'Severe Under-Reporting';
}

export default function ADMDashboard() {
  const [overview, setOverview] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [complianceRecords, setComplianceRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [overviewRes, businessesRes] = await Promise.all([
          axios.get(`${API_BASE}/adm/overview`),
          axios.get(`${API_BASE}/businesses`),
        ]);
        setOverview(overviewRes.data);
        setBusinesses(businessesRes.data || []);
      } catch (e) {
        setOverview(null);
        setBusinesses([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = sessionStorage.getItem('compliance_statuses');
      setComplianceRecords(stored ? JSON.parse(stored) : []);
    } catch (_) {
      setComplianceRecords([]);
    }
  }, []);

  const getPlanForBusiness = (businessId) => {
    const r = complianceRecords.find((x) => String(x.business_id) === String(businessId));
    return (r?.selected_plan || '').trim() || 'N/A';
  };

  const getRiskBadge = (riskLevel) => {
    const colors = {
      'Compliant': { bg: '#d4edda', fg: '#155724' },
      'Partial Compliance': { bg: '#fff3cd', fg: '#856404' },
      'Under-Reporting': { bg: '#ffe5cc', fg: '#994d00' },
      'Severe Under-Reporting': { bg: '#f8d7da', fg: '#721c24' },
      'No Compliance Data': { bg: '#e9ecef', fg: '#495057' },
    };
    const { bg, fg } = colors[riskLevel] || colors['No Compliance Data'];
    return (
      <span className="badge" style={{ backgroundColor: bg, color: fg }}>
        {riskLevel}
      </span>
    );
  };

  const getTierBadge = (tier) => {
    const className = `badge badge-${(tier || '').toLowerCase()}`;
    return <span className={className}>{tier}</span>;
  };

  if (loading) {
    return (
      <div>
        <nav className="nav">
          <a href="/">Home</a>
          <a href="/dashboard">Compliance Dashboard</a>
          <a href="/adm">ADM Dashboard</a>
        </nav>
        <div className="container">
          <div>Loading ADM overview...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="nav">
        <a href="/">Home</a>
        <a href="/dashboard">Compliance Dashboard</a>
        <a href="/adm">ADM Dashboard</a>
      </nav>
      
      <div className="container">
        <h1>ADM Dashboard</h1>
        
        {overview && (
          <>
            <div className="card">
              <h2>Overview Statistics</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Total Businesses</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{overview.total_businesses}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Total Estimated Tons/Month</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{overview.total_estimated_tons}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Average Tons/Business</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{overview.average_tons_per_business}</div>
                </div>
              </div>
            </div>

            <div className="card">
              <h2>Businesses by Waste Tier</h2>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
                <div>
                  <span className="badge badge-low">Low: {overview.businesses_by_tier.Low || 0}</span>
                </div>
                <div>
                  <span className="badge badge-medium">Medium: {overview.businesses_by_tier.Medium || 0}</span>
                </div>
                <div>
                  <span className="badge badge-high">High: {overview.businesses_by_tier.High || 0}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h2>All Businesses - Risk Assessment</h2>
              <table>
                <thead>
                  <tr>
                    <th>Business ID</th>
                    <th>Business Name</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Waste Tier</th>
                    <th>Waste Score</th>
                    <th>Plan Type</th>
                    <th>Estimated Tons/Month</th>
                    <th>Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.businesses_by_risk.map((business) => {
                    const planType = getPlanForBusiness(business.business_id);
                    const csvBiz = businesses.find((b) => String(b.business_id) === String(business.business_id));
                    const receivedTons = csvBiz?.received_waste_tons;
                    const riskLabel = getComplianceRiskLabel(
                      business.estimated_tons_per_month,
                      receivedTons,
                      planType !== 'N/A'
                    );
                    return (
                      <tr key={business.business_id}>
                        <td>{business.business_id}</td>
                        <td>{business.business_name}</td>
                        <td>{business.business_type}</td>
                        <td>{business.location}</td>
                        <td>{getTierBadge(business.waste_tier)}</td>
                        <td>{business.waste_score}</td>
                        <td>{planType}</td>
                        <td>{business.estimated_tons_per_month}</td>
                        <td>{getRiskBadge(riskLabel)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
