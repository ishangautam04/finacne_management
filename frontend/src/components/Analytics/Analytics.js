import React from 'react';
import {
  Container,
  Typography,
  Paper,
  Box
} from '@mui/material';
import { Analytics as AnalyticsIcon } from '@mui/icons-material';

const Analytics = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Analytics Dashboard
      </Typography>
      
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <AnalyticsIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="textSecondary" gutterBottom>
          Advanced Analytics Coming Soon
        </Typography>
        <Typography variant="body2" color="textSecondary">
          This section will include detailed charts, spending trends, predictions, and financial insights.
        </Typography>
      </Paper>
    </Container>
  );
};

export default Analytics;
