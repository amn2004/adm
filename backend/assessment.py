"""
Rule-based waste assessment scoring system.
No ML models or external AI services - pure rule-based logic.
"""

from typing import Dict, List
import csv
from pathlib import Path


def load_businesses(csv_path: str) -> List[Dict]:
    """Load businesses from CSV file into memory."""
    businesses = []
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            # Convert numeric fields
            row['employees'] = int(row['employees'])
            row['operating_hours_per_day'] = int(row['operating_hours_per_day'])
            row['site_area_sqm'] = int(row['site_area_sqm'])
            businesses.append(row)
    return businesses


def calculate_waste_score(business: Dict) -> Dict:
    """
    Rule-based scoring function for waste assessment.
    
    Scoring rules:
    - Construction business → high base score (50)
    - Construction or Hazardous waste → high score (+30)
    - Employees > 50 → increase score (+20)
    - Operating hours > 12/day → increase score (+15)
    - Site area > 1,000 sqm → increase score (+15)
    - Temporary operations → increase score (+10)
    
    Base score for non-construction: 20
    """
    score = 0
    
    # Base score based on business type
    if business['business_type'] == 'Construction':
        score += 50
    else:
        score += 20
    
    # Waste type scoring
    if business['primary_waste_type'] in ['Construction', 'Hazardous']:
        score += 30
    
    # Employee count scoring
    if business['employees'] > 50:
        score += 20
    
    # Operating hours scoring
    if business['operating_hours_per_day'] > 12:
        score += 15
    
    # Site area scoring
    if business['site_area_sqm'] > 1000:
        score += 15
    
    # Temporary operations scoring
    if business['operation_type'] == 'Temporary':
        score += 10
    
    # Calculate estimated tons per month based on score and business factors
    # Base calculation: score influences tons, but also consider employees and site area
    base_tons = (score / 10) * 0.5  # Rough conversion
    employee_factor = business['employees'] * 0.02  # 0.02 tons per employee per month
    area_factor = business['site_area_sqm'] / 1000  # 1 ton per 1000 sqm per month
    
    # Waste type multiplier
    waste_multiplier = {
        'Hazardous': 1.5,
        'Construction': 1.3,
        'Organic': 1.2,
        'General': 1.0
    }
    
    estimated_tons = (base_tons + employee_factor + area_factor) * waste_multiplier.get(
        business['primary_waste_type'], 1.0
    )
    
    # Determine waste tier
    if estimated_tons < 2:
        tier = 'Low'
    elif estimated_tons < 6:
        tier = 'Medium'
    else:
        tier = 'High'
    
    return {
        'waste_score': round(score, 1),
        'estimated_tons_per_month': round(estimated_tons, 2),
        'waste_tier': tier,
        'explanation': _generate_explanation(business, score, estimated_tons, tier)
    }


def _generate_explanation(business: Dict, score: float, tons: float, tier: str) -> str:
    """Generate human-readable explanation of the assessment."""
    factors = []
    
    if business['business_type'] == 'Construction':
        factors.append("Construction business type")
    if business['primary_waste_type'] in ['Construction', 'Hazardous']:
        factors.append(f"{business['primary_waste_type']} waste type")
    if business['employees'] > 50:
        factors.append(f"Large workforce ({business['employees']} employees)")
    if business['operating_hours_per_day'] > 12:
        factors.append(f"Extended operating hours ({business['operating_hours_per_day']} hrs/day)")
    if business['site_area_sqm'] > 1000:
        factors.append(f"Large site area ({business['site_area_sqm']} sqm)")
    if business['operation_type'] == 'Temporary':
        factors.append("Temporary operation")
    
    explanation = f"Waste score of {score} based on: {', '.join(factors)}. "
    explanation += f"Estimated {tons} tons/month classified as {tier} tier."
    
    return explanation


# Fixed exchange rate: 1 USD = 3.6725 AED (no live rates)
USD_TO_AED = 3.6725


def _usd_range_to_aed(low_usd: float, high_usd: float) -> str:
    """Convert USD range to AED, round to nearest 500, format with commas."""
    low_aed = round((low_usd * USD_TO_AED) / 500) * 500
    high_aed = round((high_usd * USD_TO_AED) / 500) * 500
    return f"AED {int(low_aed):,}–{int(high_aed):,}"


# Static certified waste removal plans (USD ranges converted to AED for display)
PLANS_SPEC = [
    {'name': 'Basic', 'max_tons': 2, 'description': 'Standard containers', 'pickup_frequency': 'Weekly', 'monthly_price': _usd_range_to_aed(200, 400)},
    {'name': 'Standard', 'max_tons': 6, 'description': 'Larger containers', 'pickup_frequency': 'Bi-weekly', 'monthly_price': _usd_range_to_aed(400, 800)},
    {'name': 'Premium', 'max_tons': 15, 'description': 'Multiple containers, recycling included', 'pickup_frequency': 'Weekly', 'monthly_price': _usd_range_to_aed(800, 1500)},
    {'name': 'Heavy-Duty', 'max_tons': float('inf'), 'description': 'Specialized handling, compliance support', 'pickup_frequency': 'Multiple times per week', 'monthly_price': _usd_range_to_aed(1500, 3000)},
]


def get_recommended_plan(tons_per_month: float) -> Dict:
    """
    Recommend waste removal plan based on estimated tons per month.
    Returns recommended plan and all plans with allowed/undersized flag.

    Plans:
    - Basic: ≤2 tons/month
    - Standard: 2–6 tons/month
    - Premium: 6–15 tons/month
    - Heavy-Duty: 15+ tons/month
    """
    if tons_per_month <= 2:
        plan_name = 'Basic'
    elif tons_per_month <= 6:
        plan_name = 'Standard'
    elif tons_per_month <= 15:
        plan_name = 'Premium'
    else:
        plan_name = 'Heavy-Duty'

    recommended = next(p for p in PLANS_SPEC if p['name'] == plan_name)
    all_plans = []
    for p in PLANS_SPEC:
        allowed = (tons_per_month <= p['max_tons']) if p['max_tons'] != float('inf') else True
        all_plans.append({
            'name': p['name'],
            'max_tons': p['max_tons'] if p['max_tons'] != float('inf') else None,
            'description': p['description'],
            'pickup_frequency': p['pickup_frequency'],
            'monthly_price': p['monthly_price'],
            'allowed': allowed,
            'undersized': not allowed,
        })

    return {
        'plan_name': plan_name,
        'description': recommended['description'],
        'pickup_frequency': recommended['pickup_frequency'],
        'monthly_price': recommended['monthly_price'],
        'suitable_for_tons': tons_per_month,
        'all_plans': all_plans,
    }
