# Personal Finance Analysis - Model Training on Kaggle
# 
# This notebook trains ML models using the Indian Personal Finance dataset
# and exports trained models for use in the FastAPI backend
#
# Dataset: https://www.kaggle.com/datasets/shriyashjagtap/indian-personal-finance-and-spending-habits

# ===============================
# 1. IMPORT LIBRARIES
# ===============================

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, mean_squared_error, r2_score
import joblib
import warnings
warnings.filterwarnings('ignore')

# ===============================
# 2. LOAD AND EXPLORE DATA
# ===============================

# Load the dataset
df = pd.read_csv('/kaggle/input/indian-personal-finance-and-spending-habits/indian_finance_data.csv')

print("Dataset Shape:", df.shape)
print("\nColumn Names:")
print(df.columns.tolist())
print("\nFirst 5 rows:")
df.head()

# ===============================
# 3. DATA EXPLORATION & PREPROCESSING
# ===============================

# Check for missing values
print("Missing Values:")
print(df.isnull().sum())

# Basic statistics
print("\nDataset Info:")
df.info()

print("\nNumerical Statistics:")
df.describe()

# ===============================
# 4. FEATURE ENGINEERING
# ===============================

# Create new features based on our application needs
def engineer_features(df):
    # Calculate total monthly expenses
    expense_cols = [col for col in df.columns if 'expense' in col.lower() or 'spending' in col.lower()]
    if expense_cols:
        df['total_expenses'] = df[expense_cols].sum(axis=1)
    
    # Calculate savings rate
    if 'income' in df.columns and 'total_expenses' in df.columns:
        df['savings_rate'] = ((df['income'] - df['total_expenses']) / df['income'] * 100).clip(lower=0)
    
    # Create spending categories
    if expense_cols:
        df['primary_spending_category'] = df[expense_cols].idxmax(axis=1)
    
    # Create risk categories based on savings rate and expense ratio
    if 'savings_rate' in df.columns:
        df['risk_level'] = pd.cut(df['savings_rate'], 
                                 bins=[-np.inf, 10, 20, np.inf], 
                                 labels=['High Risk', 'Medium Risk', 'Low Risk'])
    
    # Age groups
    if 'age' in df.columns:
        df['age_group'] = pd.cut(df['age'], 
                               bins=[0, 25, 35, 50, 100], 
                               labels=['Young', 'Young Adult', 'Middle Age', 'Senior'])
    
    return df

# Apply feature engineering
df_processed = engineer_features(df.copy())

# ===============================
# 5. MODEL 1: SPENDING CATEGORY PREDICTION
# ===============================

# Prepare features for spending category prediction
def prepare_spending_features(df):
    features = ['income', 'age']
    
    # Add expense columns if available
    expense_cols = [col for col in df.columns if 'expense' in col.lower() or 'spending' in col.lower()]
    features.extend(expense_cols)
    
    # Add dependents if available
    if 'dependents' in df.columns:
        features.append('dependents')
    
    return features

# Train spending category classifier
if 'primary_spending_category' in df_processed.columns:
    feature_cols = prepare_spending_features(df_processed)
    available_features = [col for col in feature_cols if col in df_processed.columns]
    
    X = df_processed[available_features].fillna(0)
    y = df_processed['primary_spending_category'].fillna('miscellaneous')
    
    # Encode categorical variables
    le_spending = LabelEncoder()
    y_encoded = le_spending.fit_transform(y)
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42)
    
    # Scale features
    scaler_spending = StandardScaler()
    X_train_scaled = scaler_spending.fit_transform(X_train)
    X_test_scaled = scaler_spending.transform(X_test)
    
    # Train Random Forest Classifier
    rf_spending = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_spending.fit(X_train_scaled, y_train)
    
    # Evaluate
    y_pred = rf_spending.predict(X_test_scaled)
    print("Spending Category Prediction Accuracy:", accuracy_score(y_test, y_pred))

# ===============================
# 6. MODEL 2: SAVINGS RATE PREDICTION
# ===============================

if 'savings_rate' in df_processed.columns:
    # Features for savings prediction
    savings_features = ['income', 'age', 'total_expenses']
    if 'dependents' in df_processed.columns:
        savings_features.append('dependents')
    
    available_savings_features = [col for col in savings_features if col in df_processed.columns]
    
    X_savings = df_processed[available_savings_features].fillna(0)
    y_savings = df_processed['savings_rate'].fillna(0)
    
    # Remove outliers
    Q1 = y_savings.quantile(0.25)
    Q3 = y_savings.quantile(0.75)
    IQR = Q3 - Q1
    mask = (y_savings >= Q1 - 1.5*IQR) & (y_savings <= Q3 + 1.5*IQR)
    
    X_savings_clean = X_savings[mask]
    y_savings_clean = y_savings[mask]
    
    # Split data
    X_train_sav, X_test_sav, y_train_sav, y_test_sav = train_test_split(
        X_savings_clean, y_savings_clean, test_size=0.2, random_state=42)
    
    # Scale features
    scaler_savings = StandardScaler()
    X_train_sav_scaled = scaler_savings.fit_transform(X_train_sav)
    X_test_sav_scaled = scaler_savings.transform(X_test_sav)
    
    # Train Random Forest Regressor
    rf_savings = RandomForestRegressor(n_estimators=100, random_state=42)
    rf_savings.fit(X_train_sav_scaled, y_train_sav)
    
    # Evaluate
    y_pred_sav = rf_savings.predict(X_test_sav_scaled)
    print("Savings Rate Prediction R² Score:", r2_score(y_test_sav, y_pred_sav))
    print("Savings Rate Prediction RMSE:", np.sqrt(mean_squared_error(y_test_sav, y_pred_sav)))

# ===============================
# 7. MODEL 3: RISK CLASSIFICATION
# ===============================

if 'risk_level' in df_processed.columns:
    # Features for risk prediction
    risk_features = ['income', 'age', 'total_expenses', 'savings_rate']
    if 'dependents' in df_processed.columns:
        risk_features.append('dependents')
    
    available_risk_features = [col for col in risk_features if col in df_processed.columns]
    
    X_risk = df_processed[available_risk_features].fillna(0)
    y_risk = df_processed['risk_level'].fillna('Medium Risk')
    
    # Encode risk levels
    le_risk = LabelEncoder()
    y_risk_encoded = le_risk.fit_transform(y_risk)
    
    # Split data
    X_train_risk, X_test_risk, y_train_risk, y_test_risk = train_test_split(
        X_risk, y_risk_encoded, test_size=0.2, random_state=42)
    
    # Scale features
    scaler_risk = StandardScaler()
    X_train_risk_scaled = scaler_risk.fit_transform(X_train_risk)
    X_test_risk_scaled = scaler_risk.transform(X_test_risk)
    
    # Train classifier
    rf_risk = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_risk.fit(X_train_risk_scaled, y_train_risk)
    
    # Evaluate
    y_pred_risk = rf_risk.predict(X_test_risk_scaled)
    print("Risk Classification Accuracy:", accuracy_score(y_test_risk, y_pred_risk))

# ===============================
# 8. SAVE MODELS
# ===============================

# Save the best performing models
try:
    # Save spending category model
    if 'rf_spending' in locals():
        joblib.dump(rf_spending, 'spending_category_model.pkl')
        joblib.dump(scaler_spending, 'spending_scaler.pkl')
        joblib.dump(le_spending, 'spending_encoder.pkl')
        print("✅ Spending category model saved")
    
    # Save savings rate model
    if 'rf_savings' in locals():
        joblib.dump(rf_savings, 'savings_rate_model.pkl')
        joblib.dump(scaler_savings, 'savings_scaler.pkl')
        print("✅ Savings rate model saved")
    
    # Save risk classification model
    if 'rf_risk' in locals():
        joblib.dump(rf_risk, 'risk_classification_model.pkl')
        joblib.dump(scaler_risk, 'risk_scaler.pkl')
        joblib.dump(le_risk, 'risk_encoder.pkl')
        print("✅ Risk classification model saved")
    
    # Save feature names for reference
    feature_info = {
        'spending_features': available_features if 'available_features' in locals() else [],
        'savings_features': available_savings_features if 'available_savings_features' in locals() else [],
        'risk_features': available_risk_features if 'available_risk_features' in locals() else []
    }
    
    import json
    with open('feature_info.json', 'w') as f:
        json.dump(feature_info, f, indent=2)
    
    print("✅ All models and metadata saved successfully!")
    print("\nDownload these files and place them in your FastAPI backend's 'models/' directory:")
    print("- spending_category_model.pkl")
    print("- spending_scaler.pkl")
    print("- spending_encoder.pkl")
    print("- savings_rate_model.pkl")
    print("- savings_scaler.pkl")
    print("- risk_classification_model.pkl")
    print("- risk_scaler.pkl")
    print("- risk_encoder.pkl")
    print("- feature_info.json")

except Exception as e:
    print(f"❌ Error saving models: {e}")

# ===============================
# 9. MODEL PERFORMANCE SUMMARY
# ===============================

print("\n" + "="*50)
print("MODEL PERFORMANCE SUMMARY")
print("="*50)

if 'rf_spending' in locals():
    print(f"📊 Spending Category Prediction: {accuracy_score(y_test, y_pred):.3f} accuracy")

if 'rf_savings' in locals():
    print(f"💰 Savings Rate Prediction: {r2_score(y_test_sav, y_pred_sav):.3f} R² score")

if 'rf_risk' in locals():
    print(f"⚠️  Risk Classification: {accuracy_score(y_test_risk, y_pred_risk):.3f} accuracy")

print("\n🎯 Models are ready for deployment!")
print("📥 Download the .pkl files and integrate them into your FastAPI backend.")

# ===============================
# 10. FEATURE IMPORTANCE ANALYSIS
# ===============================

# Plot feature importance for spending category model
if 'rf_spending' in locals():
    plt.figure(figsize=(10, 6))
    feature_importance = pd.DataFrame({
        'feature': available_features,
        'importance': rf_spending.feature_importances_
    }).sort_values('importance', ascending=False)
    
    sns.barplot(data=feature_importance.head(10), x='importance', y='feature')
    plt.title('Top 10 Features for Spending Category Prediction')
    plt.tight_layout()
    plt.show()

print("\n🚀 Training complete! Ready to integrate with your web application.")
