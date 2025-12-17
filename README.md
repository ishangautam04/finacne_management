# Personal Finance Analyzer - MERN Stack with FastAPI ML Backend

A comprehensive personal finance analysis application built with **MERN stack** (MongoDB, Express.js, React, Node.js) and **FastAPI** for machine learning backend.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React.js      │    │   Node.js/      │    │   FastAPI       │
│   Frontend      │◄──►│   Express.js    │◄──►│   ML Backend    │
│   (Port 3000)   │    │   (Port 5000)   │    │   (Port 8000)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   MongoDB       │
                       │   Database      │
                       └─────────────────┘
```

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd copilotproject
```

### 2. Start MongoDB (Required)

**Option A: MongoDB Atlas (Recommended)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get connection string
4. Update `backend/.env` with your connection string

**Option B: Local MongoDB**
```bash
# Install MongoDB locally and start
mongod
```

### 3. Start FastAPI ML Backend

```bash
cd ml-backend
pip install -r requirements.txt
python main.py
```
✅ FastAPI will run on http://localhost:8000

### 4. Start Node.js Backend

```bash
cd backend
npm run dev
```
✅ Express server will run on http://localhost:5000

### 5. Start React Frontend

```bash
cd frontend
npm start
```
✅ React app will open at http://localhost:3000

## 🤖 Machine Learning Model Training (Cloud-based)

### Training on Kaggle (Recommended)

1. **Open Kaggle Notebook**
   - Go to [Kaggle](https://www.kaggle.com)
   - Create new notebook
   - Add the dataset: [Indian Personal Finance Dataset](https://www.kaggle.com/datasets/shriyashjagtap/indian-personal-finance-and-spending-habits)

2. **Copy Training Code**
   - Copy contents of `ml-backend/kaggle_training_notebook.py`
   - Paste into Kaggle notebook
   - Run all cells

3. **Download Trained Models**
   - After training completes, download these files:
     - `spending_category_model.pkl`
     - `spending_scaler.pkl`
     - `spending_encoder.pkl`
     - `savings_rate_model.pkl`
     - `savings_scaler.pkl`
     - `risk_classification_model.pkl`
     - `risk_scaler.pkl`
     - `risk_encoder.pkl`
     - `feature_info.json`

4. **Deploy Models**
   ```bash
   # Place downloaded files in:
   ml-backend/models/
   ```

5. **Restart FastAPI**
   ```bash
   cd ml-backend
   python main.py
   ```

### Alternative: Google Colab

1. Upload `kaggle_training_notebook.py` to Google Colab
2. Upload the dataset CSV file
3. Run the notebook
4. Download trained models
5. Place in `ml-backend/models/` folder

## 📊 Features

### Current Features (Working)

- ✅ **User Authentication** (Register/Login)
- ✅ **Finance Data Entry** (Income, Expenses by category)
- ✅ **Real-time Analysis** (Savings rate, Risk assessment)
- ✅ **Rule-based Recommendations** (Budget suggestions)
- ✅ **Dashboard Overview** (Charts and summaries)
- ✅ **Data Persistence** (MongoDB storage)
- ✅ **Responsive UI** (Material-UI components)

### ML-Enhanced Features (After Model Training)

- 🔄 **Spending Category Prediction**
- 🔄 **Savings Rate Prediction**
- 🔄 **Financial Risk Scoring**
- 🔄 **Personalized Investment Suggestions**
- 🔄 **Spending Pattern Analysis**
- 🔄 **Budget Optimization**

## 🛠️ Technology Stack

### Frontend
- **React.js** - UI framework
- **Material-UI** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Chart.js** - Data visualization

### Backend (Node.js)
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### ML Backend (Python)
- **FastAPI** - API framework
- **scikit-learn** - Machine learning
- **pandas** - Data manipulation
- **numpy** - Numerical computing
- **joblib** - Model serialization

## 📁 Project Structure

```
copilotproject/
├── frontend/                 # React.js application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── context/         # Context providers
│   │   └── utils/           # Utility functions
│   └── package.json
├── backend/                  # Node.js/Express backend
│   ├── models/              # MongoDB models
│   ├── routes/              # API routes
│   ├── server.js           # Main server file
│   └── package.json
├── ml-backend/               # FastAPI ML backend
│   ├── models/              # Trained ML models (place here)
│   ├── main.py             # FastAPI application
│   ├── model_handler.py    # ML model management
│   ├── kaggle_training_notebook.py  # Training code
│   └── requirements.txt
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal_finance
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

### ML Backend
```env
PYTHONPATH=.
MODEL_PATH=models/
```

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Finance Data
- `POST /api/finance/record` - Add/update finance record
- `GET /api/finance/records` - Get user's records
- `GET /api/finance/analysis` - Get spending analysis
- `POST /api/finance/predict` - Get ML predictions

### ML Endpoints
- `POST /analyze-finance` - Analyze financial data
- `POST /predict-spending` - Predict future spending
- `GET /model-info` - Get ML model status

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   ```bash
   # Check if MongoDB is running
   sudo systemctl status mongod   # Linux
   brew services list | grep mongo  # Mac
   ```

2. **Port Already in Use**
   ```bash
   # Kill process on port 3000, 5000, or 8000
   lsof -ti:3000 | xargs kill -9
   ```

3. **ML Models Not Loading**
   - Ensure trained models are in `ml-backend/models/`
   - Check file permissions
   - Verify model file formats (.pkl)

4. **CORS Errors**
   - Verify frontend URL in backend CORS settings
   - Check if all services are running

## 🎯 Next Steps

1. **Train Models**: Use Kaggle notebook to train ML models
2. **Deploy Models**: Download and integrate trained models
3. **Test Features**: Verify ML predictions work correctly
4. **Enhance UI**: Add more visualizations and insights
5. **Deploy**: Deploy to cloud platforms (Heroku, Vercel, etc.)

## 📈 Dataset Information

**Source**: [Indian Personal Finance and Spending Habits](https://www.kaggle.com/datasets/shriyashjagtap/indian-personal-finance-and-spending-habits)

The dataset contains information about:
- Demographics (age, income, dependents)
- Spending patterns by category
- Investment preferences
- Financial goals and risk tolerance

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

**Happy Coding!** 🚀

For questions or support, please open an issue in the repository.
