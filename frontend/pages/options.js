import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export default function OptionsPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const businessId = router.query.business_id;

  useEffect(() => {
    if (!router.isReady) return;
    if (!businessId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${API_BASE}/plans/${businessId}`);
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load plans');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [router.isReady, businessId]);

  const handleSelect = (planName) => {
    if (!data) return;
    const plan = data.recommended_plan?.all_plans?.find((p) => p.name === planName);
    if (!plan || plan.undersized || !plan.allowed) return;
    setSelectedPlan(planName);
    const status = {
      business_id: data.business_id,
      business_name: data.business_name,
      selected_plan: planName,
      recommended_plan: data.recommended_plan?.plan_name,
      estimated_tons: data.estimated_tons_per_month,
      date: new Date().toISOString(),
      status: planName === data.recommended_plan?.plan_name ? 'Compliant' : 'Review Required',
    };
    try {
      const stored = JSON.parse(sessionStorage.getItem('compliance_statuses') || '[]');
      const next = stored.filter((s) => s.business_id !== data.business_id);
      next.push(status);
      sessionStorage.setItem('compliance_statuses', JSON.stringify(next));
    } catch (_) {}
  };

  if (!router.isReady || loading) {
    return (
      <div>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/select">Business Selection</Link>
          <Link href="/dashboard">Compliance Dashboard</Link>
          <Link href="/adm">ADM Dashboard</Link>
        </nav>
        <div className="container">
          <p>Loading disposal options…</p>
        </div>
      </div>
    );
  }

  if (!businessId) {
    return (
      <div>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/select">Business Selection</Link>
          <Link href="/dashboard">Compliance Dashboard</Link>
          <Link href="/adm">ADM Dashboard</Link>
        </nav>
        <div className="container">
          <div className="card">
            <h1>Disposal Options</h1>
            <p>No business selected. Please start from business selection or assessment.</p>
            <Link href="/select" className="btn btn-primary">Go to Business Selection</Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/select">Business Selection</Link>
          <Link href="/dashboard">Compliance Dashboard</Link>
          <Link href="/adm">ADM Dashboard</Link>
        </nav>
        <div className="container">
          <div className="card">
            <h1>Disposal Options</h1>
            <p>{error || 'No data'}</p>
            <Link href={`/assess?business_id=${businessId}`} className="btn btn-secondary">Back to Assessment</Link>
          </div>
        </div>
      </div>
    );
  }

  const rec = data.recommended_plan || {};
  const plans = rec.all_plans || [];

  return (
    <div>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/select">Business Selection</Link>
        <Link href="/dashboard">Compliance Dashboard</Link>
        <Link href="/adm">ADM Dashboard</Link>
      </nav>

      <div className="container">
        <h1>Disposal Options</h1>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Summary</h2>
          <p><strong>Business:</strong> {data.business_name}</p>
          <p><strong>Estimated waste:</strong> {data.estimated_tons_per_month} tons/month</p>
          <p><strong>Waste tier:</strong> <span className={`tier-${(data.waste_tier || '').toLowerCase()}`}>{data.waste_tier}</span></p>
        </div>

        <div className="card" style={{ marginBottom: '1rem', padding: '1rem', background: '#e7f3ff', borderRadius: '8px' }}>
          <strong>Recommended plan:</strong> {rec.plan_name}
          <p style={{ margin: '0.5rem 0 0', color: '#555' }}>{rec.description}</p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}>Pickup: {rec.pickup_frequency} · Monthly price: {rec.monthly_price}</p>
        </div>

        <h2 style={{ marginBottom: '1rem' }}>Certified waste removal plans</h2>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {plans.map((plan) => {
            const isRecommended = plan.name === rec.plan_name;
            const isUndersized = plan.undersized === true || plan.allowed === false;
            const canSelect = plan.allowed === true && !plan.undersized;

            return (
              <div
                key={plan.name}
                className="card"
                style={{
                  border: isRecommended ? '2px solid #0070f3' : '1px solid #ddd',
                  background: isUndersized ? '#f5f5f5' : isRecommended ? '#f0f8ff' : '#fff',
                  opacity: isUndersized ? 0.85 : 1,
                  pointerEvents: isUndersized ? 'none' : 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h3 style={{ margin: 0 }}>{plan.name}</h3>
                  <span>
                    {isRecommended && (
                      <span style={{ background: '#0070f3', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.875rem', marginRight: '0.5rem' }}>
                        Recommended
                      </span>
                    )}
                    {isUndersized && (
                      <span style={{ background: '#dc3545', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.875rem' }}>
                        Undersized — not selectable
                      </span>
                    )}
                  </span>
                </div>
                <p style={{ margin: '0.5rem 0', color: '#555' }}>{plan.description}</p>
                <p style={{ margin: '0.25rem 0', fontSize: '0.875rem' }}><strong>Pickup frequency:</strong> {plan.pickup_frequency}</p>
                <p style={{ margin: '0.25rem 0', fontSize: '0.875rem' }}><strong>Monthly price:</strong> {plan.monthly_price}</p>
                {plan.max_tons != null && (
                  <p style={{ margin: '0.25rem 0', fontSize: '0.875rem', color: '#666' }}>Max capacity: ≤{plan.max_tons} tons/month</p>
                )}
                {plan.max_tons == null && (
                  <p style={{ margin: '0.25rem 0', fontSize: '0.875rem', color: '#666' }}>Max capacity: 15+ tons/month</p>
                )}
                {canSelect && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => handleSelect(plan.name)}
                  >
                    Select {plan.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {selectedPlan && (
          <div className="card" style={{ marginTop: '1.5rem', background: '#d4edda', border: '1px solid #c3e6cb' }}>
            <h3>Plan selected: {selectedPlan}</h3>
            <p>Your selection has been recorded. View status on the Compliance Dashboard.</p>
            <Link href="/dashboard" className="btn btn-primary" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
              Go to Compliance Dashboard
            </Link>
          </div>
        )}

        <div style={{ marginTop: '1.5rem' }}>
          <Link href={`/assess?business_id=${businessId}`} className="btn btn-secondary">
            Back to Assessment
          </Link>
        </div>
      </div>
    </div>
  );
}
