from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
import json
from model_handler import model_handler

app = FastAPI(title="Personal Finance ML API", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class FinanceData(BaseModel):
    income: float
    age: int
    dependents: int
    occupation: Optional[str] = "Professional"
    city_tier: Optional[str] = "Tier-1"

class PredictionResponse(BaseModel):
    predicted_expenses: Dict[str, float]
    total_expenses: float
    disposable_income: float
    predicted_savings_rate: float
    monthly_savings: float
    risk_level: str
    expense_breakdown_percentage: Dict[str, float]

@app.get("/")
async def root():
    return {
        "message": "Personal Finance ML API",
        "version": "1.0.0",
        "status": "running",
        "models_loaded": True
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

@app.post("/predict/expenses", response_model=Dict[str, float])
async def predict_expenses(data: FinanceData):
    """Predict monthly expenses by category"""
    try:
        expenses = model_handler.predict_expenses(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        if not expenses:
            raise HTTPException(status_code=500, detail="Failed to predict expenses")
            
        return expenses
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/savings", response_model=float)
async def predict_savings(data: FinanceData):
    """Predict savings rate"""
    try:
        # First predict expenses to calculate total
        expenses = model_handler.predict_expenses(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        total_expenses = sum(expenses.values())
        
        savings_rate = model_handler.predict_savings_rate(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            total_expenses=total_expenses,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        return savings_rate
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/risk", response_model=str)
async def predict_risk(data: FinanceData):
    """Predict financial risk level"""
    try:
        # First predict expenses and savings
        expenses = model_handler.predict_expenses(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        total_expenses = sum(expenses.values())
        
        savings_rate = model_handler.predict_savings_rate(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            total_expenses=total_expenses,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        risk_level = model_handler.predict_risk_level(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            total_expenses=total_expenses,
            savings_rate=savings_rate,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        return risk_level
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/analyze", response_model=PredictionResponse)
async def comprehensive_analysis(data: FinanceData):
    """Get comprehensive financial analysis"""
    try:
        analysis = model_handler.get_financial_analysis(
            income=data.income,
            age=data.age,
            dependents=data.dependents,
            occupation=data.occupation,
            city_tier=data.city_tier
        )
        
        if not analysis:
            raise HTTPException(status_code=500, detail="Failed to generate analysis")
            
        return PredictionResponse(**analysis)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")

@app.get("/model/info")
async def model_info():
    """Get information about loaded models"""
    return {
        "models_loaded": len(model_handler.models),
        "available_models": list(model_handler.models.keys()),
        "scalers_loaded": len(model_handler.scalers),
        "label_encoders": list(model_handler.label_encoders.keys()) if model_handler.label_encoders else []
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
