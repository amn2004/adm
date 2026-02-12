# Waste Management Compliance Backend

FastAPI backend for waste management compliance system.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

Or with uvicorn directly:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

## API Endpoints

- `GET /` - Root endpoint
- `GET /businesses` - Get all businesses
- `GET /businesses/{business_id}` - Get specific business
- `GET /assess/{business_id}` - Get waste assessment for a business
- `GET /plans/{business_id}` - Get recommended waste removal plan
- `GET /adm/overview` - ADM dashboard overview

## Data

All data is loaded from `data/businesses.csv` on startup. No database required.
