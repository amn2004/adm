import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import AssessmentCard from '../components/AssessmentCard';

const API_BASE = 'http://localhost:8000';

export default function AssessPage() {
  const router = useRouter();
  const { business_id } = router.query;
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (business_id) {
      fetchAssessment();
    }
  }, [business_id]);

  const fetchAssessment = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/assess/${business_id}`);
      setAssessment(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching assessment:', error);
      setLoading(false);
    }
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
          <div>Loading assessment...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="nav">
        <a href="/">Home</a>
        <a href="/select">Business Selection</a>
        <a href="/dashboard">Compliance Dashboard</a>
        <a href="/adm">ADM Dashboard</a>
      </nav>
      
      <div className="container">
        <h1>Waste Assessment</h1>
        <AssessmentCard assessment={assessment} />
        
        {assessment && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => router.push('/select')}>
              Back to Selection
            </button>
            <Link href={`/options?business_id=${assessment.business_id}`} className="btn btn-primary">
              View Disposal Options
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
