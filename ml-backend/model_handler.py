import joblib
import numpy as np
import pandas as pd
import os
from typing import Dict, List, Tuple, Any
import logging

logger = logging.getLogger(__name__)

class ModelHandler:
    def __init__(self, model_dir='models'):
        self.model_dir = model_dir
        self.models = {}
        self.scalers = {}
        self.label_encoders = {}
        self.feature_info = {}
        self.load_models()
    
    def load_models(self):
        """Load all trained models and preprocessors"""
        try:
            # Load models
            self.models['spending'] = joblib.load(f'{self.model_dir}/spending_predictor.pkl')
            self.models['savings'] = joblib.load(f'{self.model_dir}/savings_predictor.pkl')
            self.models['risk'] = joblib.load(f'{self.model_dir}/risk_classifier.pkl')
            
            # Load preprocessors
            self.scalers = joblib.load(f'{self.model_dir}/scalers.pkl')
            self.label_encoders = joblib.load(f'{self.model_dir}/label_encoders.pkl')
            
            # Load feature info if available
            feature_info_path = f'{self.model_dir}/feature_info.pkl'
            if os.path.exists(feature_info_path):
                self.feature_info = joblib.load(feature_info_path)
            
            print("✅ All models loaded successfully!")
            
        except Exception as e:
            logger.error(f"Error loading models: {e}")
            raise
    
    def prepare_expense_features(self, income: float, age: int, dependents: int, 
                               occupation: str = "Professional", city_tier: str = "Tier-1") -> np.ndarray:
        """Prepare features for expense prediction"""
        # Create feature array
        features = {
            'Income': income,
            'Age': age,
            'Dependents': dependents,
            'Occupation_encoded': self._encode_occupation(occupation),
            'City_Tier_encoded': self._encode_city_tier(city_tier)
        }
        
        # Convert to DataFrame for consistent feature ordering
        feature_df = pd.DataFrame([features])
        
        # Scale features
        scaled_features = self.scalers['expense'].transform(feature_df)
        
        return scaled_features
    
    def prepare_savings_features(self, income: float, age: int, dependents: int,
                               total_expenses: float, occupation: str = "Professional", 
                               city_tier: str = "Tier-1") -> np.ndarray:
        """Prepare features for savings prediction"""
        features = {
            'Income': income,
            'Age': age,
            'Dependents': dependents,
            'Occupation_encoded': self._encode_occupation(occupation),
            'City_Tier_encoded': self._encode_city_tier(city_tier),
            'Total_Expenses': total_expenses
        }
        
        # Convert to DataFrame for consistent feature ordering
        feature_df = pd.DataFrame([features])
        
        # Scale features
        scaled_features = self.scalers['savings'].transform(feature_df)
        
        return scaled_features
    
    def prepare_risk_features(self, income: float, age: int, dependents: int,
                            total_expenses: float, savings_rate: float,
                            occupation: str = "Professional", city_tier: str = "Tier-1") -> np.ndarray:
        """Prepare features for risk classification"""
        features = {
            'Income': income,
            'Age': age,
            'Dependents': dependents,
            'Occupation_encoded': self._encode_occupation(occupation),
            'City_Tier_encoded': self._encode_city_tier(city_tier),
            'Total_Expenses': total_expenses,
            'Actual_Savings_Rate': savings_rate
        }
        
        # Convert to DataFrame for consistent feature ordering
        feature_df = pd.DataFrame([features])
        
        # Scale features
        scaled_features = self.scalers['risk'].transform(feature_df)
        
        return scaled_features
    
    def _encode_occupation(self, occupation: str) -> int:
        """Encode occupation to numerical value"""
        # Simple mapping - in production, you'd use the actual label encoder
        occupation_map = {
            'Professional': 0,
            'Engineer': 1,
            'Doctor': 2,
            'Teacher': 3,
            'Business': 4,
            'Other': 5
        }
        return occupation_map.get(occupation, 0)
    
    def _encode_city_tier(self, city_tier: str) -> int:
        """Encode city tier to numerical value"""
        tier_map = {
            'Tier-1': 0,
            'Tier-2': 1,
            'Tier-3': 2
        }
        return tier_map.get(city_tier, 0)
    
    def predict_expenses(self, income: float, age: int, dependents: int,
                        occupation: str = "Professional", city_tier: str = "Tier-1") -> Dict[str, float]:
        """Predict monthly expenses by category"""
        try:
            features = self.prepare_expense_features(income, age, dependents, occupation, city_tier)
            predictions = self.models['spending'].predict(features)[0]
            
            expense_categories = ['Groceries', 'Transport', 'Eating_Out', 'Entertainment', 
                                'Utilities', 'Healthcare', 'Education', 'Miscellaneous']
            
            return {category: max(0, float(pred)) for category, pred in zip(expense_categories, predictions)}
            
        except Exception as e:
            logger.error(f"Error predicting expenses: {e}")
            return {}
    
    def predict_savings_rate(self, income: float, age: int, dependents: int,
                           total_expenses: float, occupation: str = "Professional", 
                           city_tier: str = "Tier-1") -> float:
        """Predict savings rate"""
        try:
            features = self.prepare_savings_features(income, age, dependents, total_expenses, occupation, city_tier)
            prediction = self.models['savings'].predict(features)[0]
            
            return max(0, min(100, float(prediction)))  # Clamp between 0-100%
            
        except Exception as e:
            logger.error(f"Error predicting savings rate: {e}")
            return 0.0
    
    def predict_risk_level(self, income: float, age: int, dependents: int,
                          total_expenses: float, savings_rate: float,
                          occupation: str = "Professional", city_tier: str = "Tier-1") -> str:
        """Predict financial risk level"""
        try:
            features = self.prepare_risk_features(income, age, dependents, total_expenses, 
                                                savings_rate, occupation, city_tier)
            prediction = self.models['risk'].predict(features)[0]
            
            # Decode the prediction
            risk_classes = self.label_encoders['Risk_Level'].classes_
            return risk_classes[prediction]
            
        except Exception as e:
            logger.error(f"Error predicting risk level: {e}")
            return "Medium Risk"
    
    def get_financial_analysis(self, income: float, age: int, dependents: int,
                             occupation: str = "Professional", city_tier: str = "Tier-1") -> Dict:
        """Get comprehensive financial analysis"""
        try:
            # Predict expenses
            predicted_expenses = self.predict_expenses(income, age, dependents, occupation, city_tier)
            total_expenses = sum(predicted_expenses.values())
            
            # Predict savings rate
            predicted_savings_rate = self.predict_savings_rate(income, age, dependents, total_expenses, occupation, city_tier)
            
            # Predict risk level
            risk_level = self.predict_risk_level(income, age, dependents, total_expenses, predicted_savings_rate, occupation, city_tier)
            
            # Calculate additional insights
            disposable_income = income - total_expenses
            monthly_savings = disposable_income * (predicted_savings_rate / 100)
            
            return {
                'predicted_expenses': predicted_expenses,
                'total_expenses': total_expenses,
                'disposable_income': disposable_income,
                'predicted_savings_rate': predicted_savings_rate,
                'monthly_savings': monthly_savings,
                'risk_level': risk_level,
                'expense_breakdown_percentage': {
                    category: (amount / total_expenses) * 100 if total_expenses > 0 else 0
                    for category, amount in predicted_expenses.items()
                }
            }
            
        except Exception as e:
            logger.error(f"Error in financial analysis: {e}")
            return {}

# Global instance
model_handler = ModelHandler()
