const mongoose = require('mongoose');

const financeRecordSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    month: {
        type: Number,
        required: true,
        min: 1,
        max: 12
    },
    year: {
        type: Number,
        required: true,
        min: 2020,
        max: 2030
    },
    income: {
        type: Number,
        required: [true, 'Income is required'],
        min: [0, 'Income cannot be negative']
    },
    expenses: {
        groceries: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        dining: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        transportation: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        entertainment: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        utilities: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        healthcare: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        education: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        },
        miscellaneous: {
            type: Number,
            default: 0,
            min: [0, 'Expenses cannot be negative']
        }
    },
    savings: {
        type: Number,
        default: 0,
        min: [0, 'Savings cannot be negative']
    },
    investments: {
        type: Number,
        default: 0,
        min: [0, 'Investments cannot be negative']
    },
    totalExpenses: {
        type: Number,
        default: 0
    },
    savingsRate: {
        type: Number,
        default: 0
    },
    analysis: {
        riskLevel: String,
        recommendations: [String],
        budgetSuggestions: mongoose.Schema.Types.Mixed,
        investmentSuggestions: [String]
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Calculate total expenses before saving
financeRecordSchema.pre('save', function(next) {
    this.totalExpenses = 
        this.expenses.groceries + 
        this.expenses.dining +
        this.expenses.transportation +
        this.expenses.entertainment +
        this.expenses.utilities +
        this.expenses.healthcare +
        this.expenses.education +
        this.expenses.miscellaneous;
    
    // Calculate savings rate
    if (this.income > 0) {
        this.savingsRate = ((this.income - this.totalExpenses) / this.income) * 100;
    }
    
    this.updatedAt = Date.now();
    next();
});

// Create compound index for user, month, and year
financeRecordSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('FinanceRecord', financeRecordSchema);
