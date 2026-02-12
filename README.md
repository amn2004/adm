# Waste Management Compliance System

A hackathon proof-of-concept web application for waste management compliance using Next.js (frontend) and FastAPI (backend).

## Features

- **No Database**: All data loaded from CSV file on backend startup
- **Rule-Based Scoring**: AI-powered waste assessment using rule-based logic (no ML models or external APIs)
- **Business Assessment**: Automatic waste tier classification (Low/Medium/High)
- **Plan Recommendations**: Waste removal plan suggestions based on estimated waste volume
- **Compliance Tracking**: Session-based compliance status tracking
- **ADM Dashboard**: Overview of all businesses with risk assessment

## Project Structure

```
/backend
  ├─ main.py              # FastAPI application
  ├─ assessment.py        # Rule-based scoring logic
  ├─ requirements.txt     # Python dependencies
  ├─ data/
  │   └─ businesses.csv   # Mock business data

/frontend
  ├─ pages/               # Next.js pages
  │   ├─ index.js         # Business selection
  │   ├─ assess.js        # Waste assessment
  │   ├─ options.js       # Disposal options
  │   ├─ dashboard.js     # Compliance dashboard
  │   └─ adm.js           # ADM dashboard
  ├─ components/          # React components
  │   ├─ BusinessSelector.js
  │   ├─ AssessmentCard.js
  │   └─ PlanSelector.js
  └─ styles/              # Global styles
```

## Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the FastAPI server:
```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload
```

Backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Run the Next.js development server:
```bash
npm run dev
```

Frontend will be available at `http://localhost:3000`

## API Endpoints

- `GET /businesses` - Get all businesses from CSV
- `GET /businesses/{business_id}` - Get specific business
- `GET /assess/{business_id}` - Get waste assessment for a business
- `GET /plans/{business_id}` - Get recommended waste removal plan
- `GET /adm/overview` - ADM dashboard overview with aggregated data

## Waste Assessment Rules

The rule-based scoring system considers:

- **Construction business** → High base score (50)
- **Construction or Hazardous waste** → +30 points
- **Employees > 50** → +20 points
- **Operating hours > 12/day** → +15 points
- **Site area > 1,000 sqm** → +15 points
- **Temporary operations** → +10 points

## Waste Removal Plans

- **Basic**: ≤2 tons/month - Weekly pickup, standard containers
- **Standard**: 2–6 tons/month - Bi-weekly pickup, larger containers
- **Premium**: 6–15 tons/month - Weekly pickup, multiple containers, recycling
- **Heavy-Duty**: 15+ tons/month - Multiple weekly pickups, specialized handling

## Notes

- No authentication required (hackathon POC)
- No persistence - compliance data stored in browser sessionStorage
- All business data loaded from CSV on backend startup
- Rule-based AI scoring (no external AI services)
