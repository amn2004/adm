"""
FastAPI backend for waste management compliance system.
No database - all data loaded from CSV on startup.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict
import os
from pathlib import Path

from assessment import load_businesses, calculate_waste_score, get_recommended_plan

app = FastAPI(title="Waste Management Compliance API")

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load businesses on startup
CSV_PATH = Path(__file__).parent / "data" / "businesses.csv"
businesses_data: List[Dict] = []


@app.on_event("startup")
async def startup_event():
    """Load CSV data into memory on startup."""
    global businesses_data
    if not CSV_PATH.exists():
        raise FileNotFoundError(f"CSV file not found at {CSV_PATH}")
    businesses_data = load_businesses(str(CSV_PATH))
    print(f"Loaded {len(businesses_data)} businesses from CSV")


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Waste Management Compliance API", "businesses_loaded": len(businesses_data)}


@app.get("/businesses", response_model=List[Dict])
async def get_businesses():
    """Return list of all businesses from CSV."""
    return businesses_data


@app.get("/businesses/{business_id}")
async def get_business(business_id: str):
    """Get a specific business by ID."""
    business = next((b for b in businesses_data if b['business_id'] == business_id), None)
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    return business


@app.get("/assess/{business_id}")
async def assess_business(business_id: str):
    """Get waste assessment for a specific business."""
    business = next((b for b in businesses_data if b['business_id'] == business_id), None)
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    
    assessment = calculate_waste_score(business)
    return {
        "business_id": business_id,
        "business_name": business['business_name'],
        **assessment
    }


@app.get("/plans/{business_id}")
async def get_recommended_plans(business_id: str):
    """Get recommended waste removal plan for a business."""
    business = next((b for b in businesses_data if b['business_id'] == business_id), None)
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    
    assessment = calculate_waste_score(business)
    plan = get_recommended_plan(assessment['estimated_tons_per_month'])

    return {
        "business_id": business_id,
        "business_name": business['business_name'],
        "estimated_tons_per_month": assessment['estimated_tons_per_month'],
        "waste_tier": assessment['waste_tier'],
        "recommended_plan": plan
    }


@app.get("/adm/overview")
async def adm_overview():
    """ADM dashboard overview with aggregated risk data."""
    if not businesses_data:
        return {
            "total_businesses": 0,
            "businesses_by_tier": {},
            "businesses_by_risk": [],
            "total_estimated_tons": 0
        }
    
    # Calculate assessments for all businesses
    assessments = []
    tier_counts = {"Low": 0, "Medium": 0, "High": 0}
    total_tons = 0
    
    for business in businesses_data:
        assessment = calculate_waste_score(business)
        assessments.append({
            "business_id": business['business_id'],
            "business_name": business['business_name'],
            "business_type": business['business_type'],
            "location": business['location'],
            "waste_tier": assessment['waste_tier'],
            "waste_score": assessment['waste_score'],
            "estimated_tons_per_month": assessment['estimated_tons_per_month'],
            "risk_level": "High" if assessment['waste_tier'] == 'High' else 
                          "Medium" if assessment['waste_tier'] == 'Medium' else "Low"
        })
        tier_counts[assessment['waste_tier']] += 1
        total_tons += assessment['estimated_tons_per_month']
    
    # Sort by risk level (High first)
    assessments.sort(key=lambda x: (
        {'High': 0, 'Medium': 1, 'Low': 2}[x['risk_level']],
        -x['waste_score']
    ))
    
    return {
        "total_businesses": len(businesses_data),
        "businesses_by_tier": tier_counts,
        "businesses_by_risk": assessments,
        "total_estimated_tons": round(total_tons, 2),
        "average_tons_per_business": round(total_tons / len(businesses_data), 2)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
