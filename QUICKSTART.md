# Quick Start Guide

## Prerequisites

- Python 3.8+ installed
- Node.js 16+ and npm installed

## Step 1: Start the Backend

Open a terminal and run:

```bash
cd backend
pip install -r requirements.txt
python main.py
```

The backend will start at `http://localhost:8000`

You can test it by visiting:
- http://localhost:8000/businesses
- http://localhost:8000/docs (FastAPI auto-generated docs)

## Step 2: Start the Frontend

Open a **new** terminal and run:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start at `http://localhost:3000`

## Step 3: Use the Application

1. Visit `http://localhost:3000`
2. Select a business from the dropdown
3. Click "Assess Waste Compliance" to see the assessment
4. Click "View Disposal Options" to see recommended plans
5. Select a plan to record compliance status
6. View the Compliance Dashboard to see your selections
7. View the ADM Dashboard to see all businesses and risk levels

## Troubleshooting

- **Backend won't start**: Make sure port 8000 is not in use
- **Frontend won't start**: Make sure port 3000 is not in use
- **CORS errors**: Ensure backend is running before starting frontend
- **No businesses shown**: Check that `backend/data/businesses.csv` exists and has data
