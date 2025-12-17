import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import mean_absolute_error, r2_score, classification_report
import joblib
import os
import matplotlib.pyplot as plt
import seaborn as sns

class PersonalFinanceModel:
    def __init__(self):
        self.scalers = {}  # Different scalers for different models
        self.label_encoders = {}
        self.spending_predictor = None
        self.savings_predictor = None
        self.risk_classifier = None
        
    def load_and_explore_data(self, file_path):
        """Load and explore the dataset"""
        print("📊 Loading and exploring data...")
        
        self.df = pd.read_csv(file_path)
        print(f"Dataset shape: {self.df.shape}")
        print(f"Columns: {list(self.df.columns)}")
        
        # Basic statistics
        print("\n📈 Dataset Overview:")
        print(self.df.describe())
        
        # Check for missing values
        print("\n🔍 Missing values:")
        print(self.df.isnull().sum())
        
        # Categorical columns
        categorical_cols = self.df.select_dtypes(include=['object']).columns
        print(f"\n📝 Categorical columns: {list(categorical_cols)}")
        
        return self.df
    
    def preprocess_data(self):
        """Preprocess the data for ML models"""
        print("\n🔧 Preprocessing data...")
        
        # Create target variables
        # 1. Total monthly expenses
        expense_columns = ['Groceries', 'Transport', 'Eating_Out', 'Entertainment', 
                          'Utilities', 'Healthcare', 'Education', 'Miscellaneous']
        self.df['Total_Expenses'] = self.df[expense_columns].sum(axis=1)
        
        # 2. Savings rate (percentage)
        self.df['Actual_Savings_Rate'] = ((self.df['Income'] - self.df['Total_Expenses']) / self.df['Income'] * 100).clip(0, 100)
        
        # 3. Risk level based on savings rate and expenses to income ratio
        def calculate_risk_level(row):
            savings_rate = row['Actual_Savings_Rate']
            expense_ratio = row['Total_Expenses'] / row['Income']
            
            if savings_rate >= 20 and expense_ratio <= 0.7:
                return 'Low Risk'
            elif savings_rate >= 10 and expense_ratio <= 0.8:
                return 'Medium Risk'
            else:
                return 'High Risk'
        
        self.df['Risk_Level'] = self.df.apply(calculate_risk_level, axis=1)
        
        # Encode categorical variables
        categorical_cols = ['Occupation', 'City_Tier']
        for col in categorical_cols:
            le = LabelEncoder()
            self.df[f'{col}_encoded'] = le.fit_transform(self.df[col])
            self.label_encoders[col] = le
        
        print("✅ Preprocessing completed!")
        return self.df
    
    def create_features_targets(self):
        """Create feature sets and targets for different models"""
        print("\n🎯 Creating features and targets...")
        
        # Base features for predictions
        base_features = ['Income', 'Age', 'Dependents', 'Occupation_encoded', 'City_Tier_encoded']
        
        # Features for expense prediction (given income and demographics)
        self.expense_features = base_features.copy()
        
        # Features for savings prediction
        self.savings_features = base_features + ['Total_Expenses']
        
        # Features for risk classification
        self.risk_features = base_features + ['Total_Expenses', 'Actual_Savings_Rate']
        
        # Targets
        self.expense_targets = ['Groceries', 'Transport', 'Eating_Out', 'Entertainment', 
                               'Utilities', 'Healthcare', 'Education', 'Miscellaneous']
        
        print(f"📊 Expense features: {self.expense_features}")
        print(f"📊 Savings features: {self.savings_features}")
        print(f"📊 Risk features: {self.risk_features}")
        
    def train_expense_predictor(self):
        """Train model to predict monthly expenses by category"""
        print("\n🤖 Training expense prediction model...")
        
        X = self.df[self.expense_features]
        y = self.df[self.expense_targets]
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        self.scalers['expense'] = StandardScaler()
        X_train_scaled = self.scalers['expense'].fit_transform(X_train)
        X_test_scaled = self.scalers['expense'].transform(X_test)
        
        # Train Random Forest for multi-output regression
        self.spending_predictor = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
        self.spending_predictor.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_pred = self.spending_predictor.predict(X_test_scaled)
        
        print("📊 Expense Prediction Model Performance:")
        for i, category in enumerate(self.expense_targets):
            mae = mean_absolute_error(y_test.iloc[:, i], y_pred[:, i])
            r2 = r2_score(y_test.iloc[:, i], y_pred[:, i])
            print(f"  {category}: MAE = ₹{mae:.2f}, R² = {r2:.3f}")
    
    def train_savings_predictor(self):
        """Train model to predict savings rate"""
        print("\n💰 Training savings prediction model...")
        
        X = self.df[self.savings_features]
        y = self.df['Actual_Savings_Rate']
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Create separate scaler for savings features
        self.scalers['savings'] = StandardScaler()
        X_train_scaled = self.scalers['savings'].fit_transform(X_train)
        X_test_scaled = self.scalers['savings'].transform(X_test)
        
        # Train Random Forest
        self.savings_predictor = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
        self.savings_predictor.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_pred = self.savings_predictor.predict(X_test_scaled)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"📊 Savings Prediction Model Performance:")
        print(f"  Savings Rate: MAE = {mae:.2f}%, R² = {r2:.3f}")
    
    def train_risk_classifier(self):
        """Train model to classify financial risk level"""
        print("\n⚠️ Training risk classification model...")
        
        X = self.df[self.risk_features]
        y = self.df['Risk_Level']
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Create separate scaler for risk features
        self.scalers['risk'] = StandardScaler()
        X_train_scaled = self.scalers['risk'].fit_transform(X_train)
        X_test_scaled = self.scalers['risk'].transform(X_test)
        
        # Encode risk levels
        risk_encoder = LabelEncoder()
        y_train_encoded = risk_encoder.fit_transform(y_train)
        y_test_encoded = risk_encoder.transform(y_test)
        self.label_encoders['Risk_Level'] = risk_encoder
        
        # Train Random Forest Classifier
        self.risk_classifier = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
        self.risk_classifier.fit(X_train_scaled, y_train_encoded)
        
        # Evaluate
        y_pred = self.risk_classifier.predict(X_test_scaled)
        
        print("📊 Risk Classification Model Performance:")
        print(classification_report(y_test_encoded, y_pred, 
                                   target_names=risk_encoder.classes_))
    
    def save_models(self, model_dir='models'):
        """Save all trained models and encoders"""
        print(f"\n💾 Saving models to {model_dir}/...")
        
        os.makedirs(model_dir, exist_ok=True)
        
        # Save models
        joblib.dump(self.spending_predictor, f'{model_dir}/spending_predictor.pkl')
        joblib.dump(self.savings_predictor, f'{model_dir}/savings_predictor.pkl')
        joblib.dump(self.risk_classifier, f'{model_dir}/risk_classifier.pkl')
        
        # Save preprocessors
        joblib.dump(self.scalers, f'{model_dir}/scalers.pkl')
        joblib.dump(self.label_encoders, f'{model_dir}/label_encoders.pkl')
        
        # Save feature lists
        feature_info = {
            'expense_features': self.expense_features,
            'savings_features': self.savings_features,
            'risk_features': self.risk_features,
            'expense_targets': self.expense_targets
        }
        joblib.dump(feature_info, f'{model_dir}/feature_info.pkl')
        
        print("✅ All models saved successfully!")
    
    def generate_insights(self):
        """Generate insights from the data"""
        print("\n📊 Generating insights...")
        
        # Average spending by category
        expense_columns = ['Groceries', 'Transport', 'Eating_Out', 'Entertainment', 
                          'Utilities', 'Healthcare', 'Education', 'Miscellaneous']
        avg_expenses = self.df[expense_columns].mean()
        
        print("💳 Average Monthly Expenses by Category:")
        for category, amount in avg_expenses.items():
            print(f"  {category}: ₹{amount:.2f}")
        
        # Savings rate distribution
        print(f"\n💰 Average Savings Rate: {self.df['Actual_Savings_Rate'].mean():.2f}%")
        print(f"💰 Median Savings Rate: {self.df['Actual_Savings_Rate'].median():.2f}%")
        
        # Risk distribution
        risk_dist = self.df['Risk_Level'].value_counts()
        print("\n⚠️ Risk Level Distribution:")
        for risk, count in risk_dist.items():
            percentage = (count / len(self.df)) * 100
            print(f"  {risk}: {count} ({percentage:.1f}%)")
        
        # Income vs Expenses correlation
        total_expenses_corr = self.df['Income'].corr(self.df['Total_Expenses'])
        print(f"\n📈 Income vs Total Expenses Correlation: {total_expenses_corr:.3f}")

def main():
    print("🚀 Starting Personal Finance Model Training...")
    
    # Initialize model
    model = PersonalFinanceModel()
    
    # Load and explore data
    df = model.load_and_explore_data('data.csv')
    
    # Preprocess data
    df = model.preprocess_data()
    
    # Create features and targets
    model.create_features_targets()
    
    # Train models
    model.train_expense_predictor()
    model.train_savings_predictor()
    model.train_risk_classifier()
    
    # Generate insights
    model.generate_insights()
    
    # Save models
    model.save_models()
    
    print("\n🎉 Model training completed successfully!")
    print("📁 Models saved in the 'models' directory")
    print("🔧 You can now use these models in your FastAPI backend!")

if __name__ == "__main__":
    main()
