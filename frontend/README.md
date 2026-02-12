# Waste Management Compliance Frontend

Next.js frontend for waste management compliance system.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Pages

- `/` - Business selection page
- `/assess` - Waste assessment page
- `/options` - Disposal options and plan selection
- `/dashboard` - Compliance dashboard (session-only data)
- `/adm` - ADM dashboard with all businesses

## Components

- `BusinessSelector` - Dropdown for selecting businesses
- `AssessmentCard` - Displays waste assessment results
- `PlanSelector` - Shows recommended plans and allows selection

## API

The frontend connects to the FastAPI backend at `http://localhost:8000`
