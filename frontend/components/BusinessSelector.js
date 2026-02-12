import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export default function BusinessSelector({ onSelect }) {
  const [businesses, setBusinesses] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const response = await axios.get(`${API_BASE}/businesses`);
      setBusinesses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching businesses:', error);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const id = e.target.value;
    setSelectedId(id);
    if (id && onSelect) {
      const business = businesses.find(b => b.business_id === id);
      onSelect(business);
    }
  };

  if (loading) {
    return <div>Loading businesses...</div>;
  }

  return (
    <div>
      <label htmlFor="business-select" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
        Select a Business:
      </label>
      <select
        id="business-select"
        value={selectedId}
        onChange={handleChange}
      >
        <option value="">-- Choose a business --</option>
        {businesses.map((business) => (
          <option key={business.business_id} value={business.business_id}>
            {business.business_name} ({business.business_type}) - {business.location}
          </option>
        ))}
      </select>
    </div>
  );
}
