import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Chip
} from '@mui/material';
import {
  AccountBalance,
  TrendingUp,
  TrendingDown,
  Add,
  Analytics,
  Warning
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { financeAPI, formatCurrency, formatPercentage, getCurrentYear, getCurrentMonth } from '../../utils/api';

const StatCard = ({ title, value, icon, color = 'primary', trend = null }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h5" component="div">
            {value}
          </Typography>
          {trend && (
            <Box display="flex" alignItems="center" mt={1}>
              {trend > 0 ? (
                <TrendingUp sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
              ) : (
                <TrendingDown sx={{ fontSize: 16, color: 'error.main', mr: 0.5 }} />
              )}
              <Typography variant="caption" color={trend > 0 ? 'success.main' : 'error.main'}>
                {Math.abs(trend).toFixed(1)}%
              </Typography>
            </Box>
          )}
        </Box>
        <Box sx={{ color: `${color}.main` }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Get recent records (last 6 months)
      const recordsResponse = await financeAPI.getRecords({ limit: 6 });
      setRecentRecords(recordsResponse.records || []);

      // Get current year analysis
      const analysisResponse = await financeAPI.getAnalysis(getCurrentYear());
      setDashboardData(analysisResponse.yearlyAnalysis);

    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  const currentMonth = getCurrentMonth();
  const currentYear = getCurrentYear();
  const hasCurrentMonthRecord = recentRecords.some(
    record => record.month === currentMonth && record.year === currentYear
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {user?.name}! 👋
        </Typography>
        <Typography variant="subtitle1" color="textSecondary">
          Here's your financial overview for {currentYear}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Quick Actions */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/add-record')}
            color={hasCurrentMonthRecord ? "secondary" : "primary"}
          >
            {hasCurrentMonthRecord ? 'Update This Month' : 'Add This Month'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Analytics />}
            onClick={() => navigate('/analytics')}
          >
            View Analytics
          </Button>
        </Box>
      </Paper>

      {/* Stats Overview */}
      {dashboardData ? (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Income"
              value={formatCurrency(dashboardData.totals.totalIncome)}
              icon={<AccountBalance sx={{ fontSize: 40 }} />}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Expenses"
              value={formatCurrency(dashboardData.totals.totalExpenses)}
              icon={<TrendingDown sx={{ fontSize: 40 }} />}
              color="error"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Average Savings Rate"
              value={formatPercentage(dashboardData.averages.avgSavingsRate)}
              icon={<TrendingUp sx={{ fontSize: 40 }} />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Monthly Records"
              value={dashboardData.recordsCount}
              icon={<Analytics sx={{ fontSize: 40 }} />}
              color="info"
            />
          </Grid>
        </Grid>
      ) : (
        <Box textAlign="center" py={4}>
          <Warning sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No financial data available
          </Typography>
          <Typography variant="body2" color="textSecondary" paragraph>
            Start by adding your first financial record to see insights and analytics.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/add-record')}
          >
            Add Your First Record
          </Button>
        </Box>
      )}

      {/* Recent Records */}
      {recentRecords.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Recent Records
          </Typography>
          <Grid container spacing={2}>
            {recentRecords.map((record) => (
              <Grid item xs={12} sm={6} md={4} key={`${record.year}-${record.month}`}>
                <Card variant="outlined">
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle1">
                        {new Date(record.year, record.month - 1).toLocaleDateString('en-US', { 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </Typography>
                      <Chip
                        label={formatPercentage(record.savingsRate)}
                        color={record.savingsRate >= 20 ? 'success' : record.savingsRate >= 10 ? 'warning' : 'error'}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      Income: {formatCurrency(record.income)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Expenses: {formatCurrency(record.totalExpenses)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Surplus: {formatCurrency(record.income - record.totalExpenses)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}
    </Container>
  );
};

export default Dashboard;
