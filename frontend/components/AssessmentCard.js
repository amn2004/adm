export default function AssessmentCard({ assessment }) {
  if (!assessment) {
    return <div className="card">No assessment data available.</div>;
  }

  const tierClass = `tier-${assessment.waste_tier.toLowerCase()}`;
  const badgeClass = `badge badge-${assessment.waste_tier.toLowerCase()}`;

  return (
    <div className="card">
      <h2>Waste Assessment</h2>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Business:</strong> {assessment.business_name}
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Waste Score</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{assessment.waste_score}</div>
        </div>
        
        <div>
          <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Estimated Tons/Month</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{assessment.estimated_tons_per_month}</div>
        </div>
        
        <div>
          <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Waste Tier</div>
          <div>
            <span className={badgeClass}>{assessment.waste_tier}</span>
          </div>
        </div>
      </div>
      
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '6px' }}>
        <strong>Explanation:</strong>
        <p style={{ marginTop: '0.5rem', color: '#555' }}>{assessment.explanation}</p>
      </div>
    </div>
  );
}
