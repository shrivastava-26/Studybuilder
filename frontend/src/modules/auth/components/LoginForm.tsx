import { useState, FormEvent } from 'react';
import { Alert, Button, CircularProgress, Stack, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useApolloClient } from '@apollo/client';
import { useAuth } from '../../../store';
import { useLoginMutation, ME_QUERY } from '../services/auth.service';
import { ROUTES } from '../../../constants';

const LoginForm = () => {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loginMutation, { loading, error }] = useLoginMutation();
  const { login } = useAuth();
  const navigate  = useNavigate();
  const client    = useApolloClient();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await loginMutation({ variables: { email, password } });
      if (data?.login) {
        const { data: meData } = await client.query({ query: ME_QUERY, fetchPolicy: 'network-only' });
        const role   = meData?.me?.role  ?? 'VIEWER';
        const uEmail = meData?.me?.email ?? email;
        login(role, uEmail);
        navigate(ROUTES.DASHBOARD);
      }
    } catch {
      // error surfaced via Apollo error state
    }
  };

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={2}>
      <TextField
        label="Email address" type="email" value={email}
        onChange={(e) => setEmail(e.target.value)}
        required fullWidth autoComplete="email"
        autoFocus
      />
      <TextField
        label="Password" type="password" value={password}
        onChange={(e) => setPassword(e.target.value)}
        required fullWidth autoComplete="current-password"
      />

      {error && <Alert severity="error" sx={{ py: 0.5 }}>{error.message}</Alert>}

      <Button
        type="submit" variant="contained" fullWidth size="large"
        disabled={loading}
        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
        sx={{ py: 1.25, mt: 1 }}
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </Button>
    </Stack>
  );
};

export default LoginForm;
