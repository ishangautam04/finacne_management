const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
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

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { name, age, dependents, monthlyIncome, investmentExperience, financialGoals } = req.body;
        
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields if provided
        if (name) user.name = name;
        if (age) user.age = age;
        if (dependents !== undefined) user.dependents = dependents;
        if (monthlyIncome) user.monthlyIncome = monthlyIncome;
        if (investmentExperience) user.investmentExperience = investmentExperience;
        if (financialGoals) user.financialGoals = financialGoals;

        await user.save();

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age,
                dependents: user.dependents,
                monthlyIncome: user.monthlyIncome,
                investmentExperience: user.investmentExperience,
                financialGoals: user.financialGoals
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: 'Server error updating profile' });
    }
});

// Add financial goal
router.post('/goals', authenticateToken, async (req, res) => {
    try {
        const { goal, targetAmount, timeframe, priority = 'Medium' } = req.body;
        
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.financialGoals.push({
            goal,
            targetAmount,
            timeframe,
            priority
        });

        await user.save();

        res.json({
            message: 'Financial goal added successfully',
            goals: user.financialGoals
        });
    } catch (error) {
        console.error('Add goal error:', error);
        res.status(500).json({ message: 'Server error adding financial goal' });
    }
});

// Update financial goal
router.put('/goals/:goalId', authenticateToken, async (req, res) => {
    try {
        const { goalId } = req.params;
        const { goal, targetAmount, timeframe, priority } = req.body;
        
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const goalIndex = user.financialGoals.findIndex(g => g._id.toString() === goalId);
        if (goalIndex === -1) {
            return res.status(404).json({ message: 'Financial goal not found' });
        }

        // Update goal fields
        if (goal) user.financialGoals[goalIndex].goal = goal;
        if (targetAmount) user.financialGoals[goalIndex].targetAmount = targetAmount;
        if (timeframe) user.financialGoals[goalIndex].timeframe = timeframe;
        if (priority) user.financialGoals[goalIndex].priority = priority;

        await user.save();

        res.json({
            message: 'Financial goal updated successfully',
            goals: user.financialGoals
        });
    } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({ message: 'Server error updating financial goal' });
    }
});

// Delete financial goal
router.delete('/goals/:goalId', authenticateToken, async (req, res) => {
    try {
        const { goalId } = req.params;
        
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.financialGoals = user.financialGoals.filter(g => g._id.toString() !== goalId);
        await user.save();

        res.json({
            message: 'Financial goal deleted successfully',
            goals: user.financialGoals
        });
    } catch (error) {
        console.error('Delete goal error:', error);
        res.status(500).json({ message: 'Server error deleting financial goal' });
    }
});

// Get user's financial goals
router.get('/goals', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            goals: user.financialGoals || []
        });
    } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({ message: 'Server error fetching financial goals' });
    }
});

module.exports = router;
