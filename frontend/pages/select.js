import { useState } from 'react';
import { useRouter } from 'next/router';
import BusinessSelector from '../components/BusinessSelector';

export default function SelectPage() {
  const router = useRouter();
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  const handleSelect = (business) => {
    setSelectedBusiness(business);
  };

  const handleAssess = () => {
    if (selectedBusiness) {
      router.push(`/assess?business_id=${selectedBusiness.business_id}`);
    }
  };

  return (
    <div>
      <nav className="nav">
        <a href="/">Home</a>
        <a href="/select">Business Selection</a>
        <a href="/dashboard">Compliance Dashboard</a>
        <a href="/adm">ADM Dashboard</a>
      </nav>

      <div className="container">
        <h1>Business Selection</h1>
        <div className="card">
          <h2>Select a business to assess waste compliance</h2>
          <BusinessSelector onSelect={handleSelect} />

          {selectedBusiness && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8f9fa', borderRadius: '6px' }}>
              <h3>Selected Business:</h3>
              <p><strong>Name:</strong> {selectedBusiness.business_name}</p>
              <p><strong>Type:</strong> {selectedBusiness.business_type}</p>
              <p><strong>Location:</strong> {selectedBusiness.location}</p>
              <p><strong>Employees:</strong> {selectedBusiness.employees}</p>
              <p><strong>Waste Type:</strong> {selectedBusiness.primary_waste_type}</p>

              <button className="btn btn-primary" onClick={handleAssess}>
                Assess Waste Compliance
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
