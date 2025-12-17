const express = require('express');
const FinanceRecord = require('../models/FinanceRecord');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const router = express.Router();

// Middleware to authenticate user
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Add/Update finance record
router.post('/record', authenticateToken, async (req, res) => {
    try {
        const { 
            month, 
            year, 
            income, 
            expenses,
            savings,
            investments 
        } = req.body;

        // Check if record already exists for this month/year
        let financeRecord = await FinanceRecord.findOne({
            userId: req.user.userId,
            month,
            year
        });

        if (financeRecord) {
            // Update existing record
            financeRecord.income = income;
            financeRecord.expenses = expenses;
            financeRecord.savings = savings || 0;
            financeRecord.investments = investments || 0;
        } else {
            // Create new record
            financeRecord = new FinanceRecord({
                userId: req.user.userId,
                month,
                year,
                income,
                expenses,
                savings: savings || 0,
                investments: investments || 0
            });
        }

        await financeRecord.save();

        // Get user data for ML analysis
        const user = await User.findById(req.user.userId);
        
        // Call ML backend for analysis
        try {
            const mlResponse = await axios.post('http://localhost:8000/analyze', {
                income: financeRecord.income,
                age: user.age,
                dependents: user.dependents,
                occupation: user.occupation || "Professional",
                city_tier: user.city_tier || "Tier-1"
            });

            // Store analysis results
            financeRecord.analysis = {
                riskLevel: mlResponse.data.risk_level,
                predictedExpenses: mlResponse.data.predicted_expenses,
                savingsRate: mlResponse.data.predicted_savings_rate,
                monthlySavings: mlResponse.data.monthly_savings
            };

            await financeRecord.save();

            res.json({
                message: 'Finance record saved successfully',
                record: financeRecord,
                analysis: mlResponse.data
            });
        } catch (mlError) {
            console.error('ML API error:', mlError.message);
            // Save record without ML analysis
            res.json({
                message: 'Finance record saved (analysis unavailable)',
                record: financeRecord,
                note: 'ML analysis service is currently unavailable'
            });
        }

    } catch (error) {
        console.error('Finance record error:', error);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: 'Server error saving finance record' });
    }
});

// Get user's finance records
router.get('/records', authenticateToken, async (req, res) => {
    try {
        const { year, month, limit = 12 } = req.query;
        
        let query = { userId: req.user.userId };
        
        if (year) query.year = parseInt(year);
        if (month) query.month = parseInt(month);

        const records = await FinanceRecord.find(query)
            .sort({ year: -1, month: -1 })
            .limit(parseInt(limit));

        res.json({
            records,
            count: records.length
        });
    } catch (error) {
        console.error('Get records error:', error);
        res.status(500).json({ message: 'Server error fetching records' });
    }
});

// Get specific finance record
router.get('/record/:year/:month', authenticateToken, async (req, res) => {
    try {
        const { year, month } = req.params;
        
        const record = await FinanceRecord.findOne({
            userId: req.user.userId,
            year: parseInt(year),
            month: parseInt(month)
        });

        if (!record) {
            return res.status(404).json({ message: 'Finance record not found' });
        }

        res.json({ record });
    } catch (error) {
        console.error('Get record error:', error);
        res.status(500).json({ message: 'Server error fetching record' });
    }
});

// Delete finance record
router.delete('/record/:year/:month', authenticateToken, async (req, res) => {
    try {
        const { year, month } = req.params;
        
        const record = await FinanceRecord.findOneAndDelete({
            userId: req.user.userId,
            year: parseInt(year),
            month: parseInt(month)
        });

        if (!record) {
            return res.status(404).json({ message: 'Finance record not found' });
        }

        res.json({ message: 'Finance record deleted successfully' });
    } catch (error) {
        console.error('Delete record error:', error);
        res.status(500).json({ message: 'Server error deleting record' });
    }
});

// Get spending analysis
router.get('/analysis', authenticateToken, async (req, res) => {
    try {
        const { year = new Date().getFullYear() } = req.query;
        
        const records = await FinanceRecord.find({
            userId: req.user.userId,
            year: parseInt(year)
        }).sort({ month: 1 });

        if (records.length === 0) {
            return res.json({ 
                message: 'No records found for analysis',
                yearlyAnalysis: null 
            });
        }

        // Calculate yearly totals and averages
        const yearlyTotals = records.reduce((acc, record) => {
            acc.totalIncome += record.income;
            acc.totalExpenses += record.totalExpenses;
            acc.totalSavings += record.savings;
            acc.totalInvestments += record.investments;
            
            // Category totals
            Object.keys(record.expenses).forEach(category => {
                if (!acc.categoryTotals[category]) acc.categoryTotals[category] = 0;
                acc.categoryTotals[category] += record.expenses[category];
            });
            
            return acc;
        }, {
            totalIncome: 0,
            totalExpenses: 0,
            totalSavings: 0,
            totalInvestments: 0,
            categoryTotals: {}
        });

        const averages = {
            avgIncome: yearlyTotals.totalIncome / records.length,
            avgExpenses: yearlyTotals.totalExpenses / records.length,
            avgSavings: yearlyTotals.totalSavings / records.length,
            avgSavingsRate: records.reduce((sum, r) => sum + r.savingsRate, 0) / records.length
        };

        res.json({
            yearlyAnalysis: {
                year: parseInt(year),
                recordsCount: records.length,
                totals: yearlyTotals,
                averages,
                monthlyData: records.map(r => ({
                    month: r.month,
                    income: r.income,
                    totalExpenses: r.totalExpenses,
                    savingsRate: r.savingsRate,
                    expenses: r.expenses
                }))
            }
        });
    } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({ message: 'Server error generating analysis' });
    }
});

// Get ML predictions
router.post('/predict', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        const financeData = req.body;

        const response = await axios.post('http://localhost:8000/predict/expenses', {
            income: financeData.income,
            age: user.age,
            dependents: user.dependents,
            occupation: user.occupation || "Professional",
            city_tier: user.city_tier || "Tier-1"
        });

        res.json(response.data);
    } catch (error) {
        console.error('Prediction error:', error);
        if (error.response) {
            res.status(error.response.status).json({ 
                message: 'ML prediction service error',
                error: error.response.data 
            });
        } else {
            res.status(500).json({ message: 'ML prediction service unavailable' });
        }
    }
});

module.exports = router;
