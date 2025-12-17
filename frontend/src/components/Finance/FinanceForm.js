import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  TextField,
  Button,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import { Save, Calculate } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { financeAPI, getCurrentMonth, getCurrentYear, getMonthName, formatCurrency } from '../../utils/api';

const FinanceForm = () => {
  const [formData, setFormData] = useState({
    month: getCurrentMonth(),
    year: getCurrentYear(),
    income: '',
    expenses: {
      groceries: '',
      dining: '',
      transportation: '',
      entertainment: '',
      utilities: '',
      healthcare: '',
      education: '',
      miscellaneous: ''
    },
    savings: '',
    investments: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [analysis, setAnalysis] = useState(null);
  
  const navigate = useNavigate();

  // Load existing record if editing
  useEffect(() => {
    loadExistingRecord();
  }, [formData.month, formData.year]);

  const loadExistingRecord = async () => {
    try {
      const response = await financeAPI.getRecord(formData.year, formData.month);
      if (response.record) {
        setFormData(prev => ({
          ...prev,
          income: response.record.income.toString(),
          expenses: Object.keys(response.record.expenses).reduce((acc, key) => ({
            ...acc,
            [key]: response.record.expenses[key].toString()
          }), {}),
          savings: response.record.savings.toString(),
          investments: response.record.investments.toString()
        }));
        setAnalysis(response.record.analysis);
      }
    } catch (err) {
      // Record doesn't exist, which is fine for new records
      console.log('No existing record found');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name in formData.expenses) {
      setFormData(prev => ({
        ...prev,
        expenses: {
          ...prev.expenses,
          [name]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const calculateTotals = () => {
    const totalExpenses = Object.values(formData.expenses)
      .reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
    
    const income = parseFloat(formData.income) || 0;
    const surplus = income - totalExpenses;
    const savingsRate = income > 0 ? (surplus / income) * 100 : 0;

    return {
      totalExpenses,
      surplus,
      savingsRate
    };
  };

  const handleCalculateAnalysis = async () => {
    try {
      setCalculating(true);
      setError('');

      const totals = calculateTotals();
      
      // Prepare data for ML analysis
      const analysisData = {
        income: parseFloat(formData.income) || 0,
        monthly_groceries: parseFloat(formData.expenses.groceries) || 0,
        monthly_dining: parseFloat(formData.expenses.dining) || 0,
        monthly_transportation: parseFloat(formData.expenses.transportation) || 0,
        monthly_entertainment: parseFloat(formData.expenses.entertainment) || 0,
        monthly_utilities: parseFloat(formData.expenses.utilities) || 0,
        monthly_healthcare: parseFloat(formData.expenses.healthcare) || 0,
        monthly_education: parseFloat(formData.expenses.education) || 0,
        monthly_miscellaneous: parseFloat(formData.expenses.miscellaneous) || 0
      };

      // Call ML API through backend
      const response = await financeAPI.getPredictions(analysisData);
      setAnalysis(response);
      
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Failed to calculate analysis. Please try again.');
    } finally {
      setCalculating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Convert string values to numbers
      const recordData = {
        month: parseInt(formData.month),
        year: parseInt(formData.year),
        income: parseFloat(formData.income) || 0,
        expenses: Object.keys(formData.expenses).reduce((acc, key) => ({
          ...acc,
          [key]: parseFloat(formData.expenses[key]) || 0
        }), {}),
        savings: parseFloat(formData.savings) || 0,
        investments: parseFloat(formData.investments) || 0
      };

      const response = await financeAPI.saveRecord(recordData);
      
      if (response.analysis) {
        setAnalysis(response.analysis);
      }
      
      setSuccess('Financial record saved successfully!');
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (err) {
      console.error('Save error:', err);
      setError(err.response?.data?.message || 'Failed to save record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Add Financial Record
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* Form Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Financial Data for {getMonthName(formData.month)} {formData.year}
            </Typography>
            
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Month and Year */}
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Month</InputLabel>
                    <Select
                      name="month"
                      value={formData.month}
                      onChange={handleChange}
                      label="Month"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <MenuItem key={i + 1} value={i + 1}>
                          {getMonthName(i + 1)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name="year"
                    label="Year"
                    type="number"
                    value={formData.year}
                    onChange={handleChange}
                    inputProps={{ min: 2020, max: 2030 }}
                  />
                </Grid>

                {/* Income */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="income"
                    label="Monthly Income (₹)"
                    type="number"
                    value={formData.income}
                    onChange={handleChange}
                    inputProps={{ min: 0, step: 0.01 }}
                    required
                  />
                </Grid>

                {/* Expenses */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                    Monthly Expenses
                  </Typography>
                </Grid>

                {Object.keys(formData.expenses).map((category) => (
                  <Grid item xs={12} sm={6} key={category}>
                    <TextField
                      fullWidth
                      name={category}
                      label={`${category.charAt(0).toUpperCase() + category.slice(1)} (₹)`}
                      type="number"
                      value={formData.expenses[category]}
                      onChange={handleChange}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  </Grid>
                ))}

                {/* Savings and Investments */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="savings"
                    label="Savings (₹)"
                    type="number"
                    value={formData.savings}
                    onChange={handleChange}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="investments"
                    label="Investments (₹)"
                    type="number"
                    value={formData.investments}
                    onChange={handleChange}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<Save />}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Save Record'}
                </Button>
                
                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<Calculate />}
                  onClick={handleCalculateAnalysis}
                  disabled={calculating || !formData.income}
                >
                  {calculating ? <CircularProgress size={24} /> : 'Get Analysis'}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Summary Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Summary
            </Typography>
            <Box>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Total Income:</strong> {formatCurrency(parseFloat(formData.income) || 0)}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Total Expenses:</strong> {formatCurrency(totals.totalExpenses)}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Surplus/Deficit:</strong> {formatCurrency(totals.surplus)}
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: totals.savingsRate >= 20 ? 'success.main' : 
                         totals.savingsRate >= 10 ? 'warning.main' : 'error.main'
                }}
              >
                <strong>Savings Rate:</strong> {totals.savingsRate.toFixed(1)}%
              </Typography>
            </Box>
          </Paper>

          {/* Analysis Section */}
          {analysis && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                AI Analysis
              </Typography>
              <Box>
                {analysis.recommendations && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Recommendations:
                    </Typography>
                    {analysis.recommendations.slice(0, 3).map((rec, index) => (
                      <Typography key={index} variant="body2" sx={{ mb: 0.5, fontSize: '0.9rem' }}>
                        • {rec}
                      </Typography>
                    ))}
                  </Box>
                )}
                
                {analysis.analysis?.risk_assessment && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Risk Level:</strong> {analysis.analysis.risk_assessment}
                  </Typography>
                )}
              </Box>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default FinanceForm;
