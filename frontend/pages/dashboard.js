import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import axios from 'axios';

const PICKUP_DAYS = {
  'Weekly': 7,
  'Bi-weekly': 14,
  'Multiple times per week': 3,
};

const PLAN_PICKUP = {
  'Basic': 'Weekly',
  'Standard': 'Bi-weekly',
  'Premium': 'Weekly',
  'Heavy-Duty': 'Multiple times per week',
};

const CONTRACT_START = new Date('2025-01-01');
const CONTRACT_END = new Date('2026-01-01');

function parseNum(val) {
  if (val == null || val === '') return null;
  const n = parseFloat(String(val).trim());
  return isNaN(n) ? null : n;
}

export default function Dashboard() {
  const [businesses, setBusinesses] = useState([]);
  const [complianceRecords, setComplianceRecords] = useState([]);
  const [selectedId, setSelectedId] = useState('');

  const loadSession = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = sessionStorage.getItem('compliance_statuses');
      setComplianceRecords(stored ? JSON.parse(stored) : []);
    } catch (_) {
      setComplianceRecords([]);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('http://localhost:8000/businesses');
        setBusinesses(res.data || []);
      } catch (_) {
        setBusinesses([]);
      }
    })();
  }, []);

  const withPlan = complianceRecords.filter((r) => (r.selected_plan || '').trim());
  const selected = complianceRecords.find((r) => String(r.business_id) === String(selectedId));
  const csvBusiness = businesses.find((b) => String(b.business_id) === String(selectedId));

  const estimatedTons = selected ? parseNum(selected.estimated_tons) : null;
  const rawReceived = csvBusiness?.received_waste_tons;
  const isMissingReceipt = rawReceived == null || String(rawReceived).trim() === '';
  const receivedTons = isMissingReceipt ? null : parseNum(rawReceived);

  const compliance =
    isMissingReceipt
      ? { label: 'Missing receipt', icon: '❌', color: '#dc3545' }
      : receivedTons >= (estimatedTons ?? 0)
        ? { label: 'Compliant', icon: '✅', color: '#28a745' }
        : { label: 'Review Required', icon: '⚠', color: '#ffc107' };

  const planName = (selected?.selected_plan || '').trim();
  const pickupFreq = PLAN_PICKUP[planName] || 'Weekly';
  const daysToAdd = PICKUP_DAYS[pickupFreq] ?? 7;
  const nextPickup = new Date();
  nextPickup.setDate(nextPickup.getDate() + daysToAdd);

  return (
    <div>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/select">Business Selection</Link>
        <Link href="/dashboard">Compliance Dashboard</Link>
        <Link href="/adm">ADM Dashboard</Link>
      </nav>

      <div className="container">
        <h1>Business Compliance Dashboard</h1>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="business-select" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
            Select a business to view compliance status
          </label>
          <select
            id="business-select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">-- Choose a business --</option>
            {withPlan.map((r) => (
              <option key={r.business_id} value={r.business_id}>
                {r.business_name}
              </option>
            ))}
          </select>
        </div>

        {withPlan.length === 0 && (
          <div className="card">
            <p>No businesses with a plan yet. Use Business Selection from the nav to assess a business and select a disposal plan first.</p>
          </div>
        )}

        {withPlan.length > 0 && !selectedId && (
          <div className="card">
            <p>Select a business from the dropdown above to view compliance status and plan details.</p>
          </div>
        )}

        {selectedId && selected && (
          <>
            <div
              className="card"
              style={{
                marginBottom: '1.5rem',
                borderLeft: `4px solid ${compliance.color}`,
                background: compliance.color === '#28a745' ? '#d4edda' : compliance.color === '#ffc107' ? '#fff3cd' : '#f8d7da',
              }}
            >
              <h2 style={{ marginBottom: '0.5rem' }}>Compliance Status</h2>
              <p style={{ fontSize: '1.25rem', margin: 0 }}>
                {compliance.icon} <strong>{compliance.label}</strong>
              </p>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ marginBottom: '1rem' }}>Plan Details</h2>
              <p><strong>Plan name:</strong> {planName || '—'}</p>
              <p><strong>Estimated tons:</strong> {estimatedTons != null ? estimatedTons : '—'}</p>
              <p><strong>Pickup frequency:</strong> {pickupFreq}</p>
              <p><strong>Contract start:</strong> {CONTRACT_START.toLocaleDateString()}</p>
              <p><strong>Contract end:</strong> {CONTRACT_END.toLocaleDateString()}</p>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ marginBottom: '1rem' }}>Upcoming Actions</h2>
              <p><strong>Next scheduled pickup:</strong> {planName ? nextPickup.toLocaleDateString() : '—'}</p>
              <p><strong>Plan expiration / renewal:</strong> {planName ? CONTRACT_END.toLocaleDateString() : '—'}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
