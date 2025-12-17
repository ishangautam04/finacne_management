import React from 'react';
import {
  Container,
  Typography,
  Paper,
  Box
} from '@mui/material';
import { AccountCircle } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Profile Settings
      </Typography>
      
      <Paper sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <AccountCircle sx={{ fontSize: 60, mr: 2, color: 'text.secondary' }} />
          <Box>
            <Typography variant="h5">{user?.name}</Typography>
            <Typography variant="body2" color="textSecondary">{user?.email}</Typography>
          </Box>
        </Box>
        
        <Typography variant="body1" color="textSecondary">
          Profile management features coming soon. You'll be able to update your personal information, 
          financial goals, and preferences here.
        </Typography>
      </Paper>
    </Container>
  );
};

export default Profile;
