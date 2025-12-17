import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Box,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import axios from 'axios';

const MLTester = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    income: 50000,
    age: 30,
    dependents: 2,
    occupation: 'Engineer',
    city_tier: 'Tier-1'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'income' || name === 'age' || name === 'dependents' 
        ? Number(value) 
        : value
    }));
  };

  const testMLModel = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      console.log('Testing ML model with data:', formData);
      
      // Direct call to FastAPI ML backend
      const response = await axios.post('http://localhost:8000/analyze', formData);
      
      console.log('ML Response:', response.data);
      setResults(response.data);
      
    } catch (err) {
      console.error('ML Test Error:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to connect to ML backend');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom align="center" color="primary">
        🤖 ML Model Direct Tester
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom align="center" color="text.secondary">
        Test FastAPI ML Backend directly without authentication
      </Typography>

      <Grid container spacing={4}>
        {/* Input Form */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Input Data
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Monthly Income (₹)"
                  name="income"
                  type="number"
                  value={formData.income}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Dependents"
                  name="dependents"
                  type="number"
                  value={formData.dependents}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Occupation"
                  name="occupation"
                  select
                  value={formData.occupation}
                  onChange={handleInputChange}
                  variant="outlined"
                  SelectProps={{ native: true }}
                >
                  <option value="Professional">Professional</option>
                  <option value="Engineer">Engineer</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Business">Business</option>
                  <option value="Other">Other</option>
                </TextField>
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="City Tier"
                  name="city_tier"
                  select
                  value={formData.city_tier}
                  onChange={handleInputChange}
                  variant="outlined"
                  SelectProps={{ native: true }}
                >
                  <option value="Tier-1">Tier-1</option>
                  <option value="Tier-2">Tier-2</option>
                  <option value="Tier-3">Tier-3</option>
                </TextField>
              </Grid>
              
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={testMLModel}
                  disabled={loading}
                  sx={{ mt: 2 }}
                >
                  {loading ? (
                    <>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Testing ML Model...
                    </>
                  ) : (
                    '🚀 Test ML Model'
                  )}
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Results */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, minHeight: 400 }}>
            <Typography variant="h6" gutterBottom>
              ML Prediction Results
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                <strong>Error:</strong> {error}
              </Alert>
            )}
            
            {results && (
              <Box>
                {/* Risk Level */}
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Risk Assessment
                    </Typography>
                    <Chip 
                      label={results.risk_level} 
                      color={results.risk_level === 'Low Risk' ? 'success' : 'warning'}
                      size="large"
                    />
                  </CardContent>
                </Card>

                {/* Financial Summary */}
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Financial Summary
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Total Expenses:
                        </Typography>
                        <Typography variant="h6">
                          {formatCurrency(results.total_expenses)}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Savings Rate:
                        </Typography>
                        <Typography variant="h6">
                          {results.predicted_savings_rate?.toFixed(1)}%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Monthly Savings:
                        </Typography>
                        <Typography variant="h6">
                          {formatCurrency(results.monthly_savings)}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Disposable Income:
                        </Typography>
                        <Typography variant="h6">
                          {formatCurrency(results.disposable_income)}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Expense Breakdown */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Predicted Monthly Expenses
                    </Typography>
                    <Grid container spacing={1}>
                      {Object.entries(results.predicted_expenses || {}).map(([category, amount]) => (
                        <Grid item xs={6} key={category}>
                          <Typography variant="body2" color="text.secondary">
                            {category}:
                          </Typography>
                          <Typography variant="body1">
                            {formatCurrency(amount)}
                          </Typography>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Box>
            )}
            
            {!results && !error && !loading && (
              <Box 
                display="flex" 
                alignItems="center" 
                justifyContent="center" 
                height="200px"
                flexDirection="column"
              >
                <Typography variant="body1" color="text.secondary" align="center">
                  Click "Test ML Model" to see predictions
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
                  This will directly call FastAPI on port 8000
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
      
      {/* Connection Status */}
      <Box mt={4}>
        <Alert severity="info">
          <Typography variant="body2">
            <strong>Testing:</strong> FastAPI ML Backend (http://localhost:8000/analyze)
            <br />
            <strong>Status:</strong> {loading ? 'Testing...' : results ? 'Connected ✅' : error ? 'Connection Failed ❌' : 'Ready to test'}
          </Typography>
        </Alert>
      </Box>
    </Container>
  );
};

export default MLTester;
