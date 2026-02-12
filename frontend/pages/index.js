import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();

  const cards = [
    {
      title: 'Business Waste Assessment',
      description: 'Assess waste generation and select disposal options',
      href: '/select',
    },
    {
      title: 'Business Compliance Dashboard',
      description: 'View compliance status for a selected business',
      href: '/dashboard',
    },
    {
      title: 'ADM Monitoring Dashboard',
      description: 'View waste risk overview across all businesses',
      href: '/adm',
    },
  ];

  return (
    <div>
      <nav className="nav">
        <a href="/">Home</a>
        <a href="/dashboard">Compliance Dashboard</a>
        <a href="/adm">ADM Dashboard</a>
      </nav>

      <div className="container">
        <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>
          Abu Dhabi Waste Compliance Portal (Demo)
        </h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
            maxWidth: '900px',
            margin: '0 auto',
          }}
        >
          {cards.map((card) => (
            <div
              key={card.href}
              className="card"
              role="button"
              tabIndex={0}
              onClick={() => router.push(card.href)}
              onKeyDown={(e) => e.key === 'Enter' && router.push(card.href)}
              style={{
                cursor: 'pointer',
                minHeight: '160px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'box-shadow 0.2s, transform 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.transform = '';
              }}
            >
              <h2 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>{card.title}</h2>
              <p style={{ color: '#555', flex: 1, marginBottom: '1rem' }}>{card.description}</p>
              <span style={{ color: '#0070f3', fontWeight: 500 }}>Open →</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
