import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import { useAuth } from '@/shared/hooks/useAuth';
import { getErrorMessage } from '@/shared/api/error-parser';

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Mui.Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      sx={{ bgcolor: 'background.default' }}
    >
      <Mui.Card sx={{ maxWidth: 420, width: '100%', mx: 2 }}>
        <Mui.CardContent sx={{ p: 4 }}>
          <Mui.Box display="flex" alignItems="center" justifyContent="center" mb={3}>
            <Icons.MovieIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
            <Mui.Typography variant="h4" color="primary">
              MovieWiki
            </Mui.Typography>
          </Mui.Box>

          <Mui.Typography variant="h6" textAlign="center" mb={3}>
            Sign in to your account
          </Mui.Typography>

          {error && (
            <Mui.Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Mui.Alert>
          )}

          <Mui.Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Mui.TextField
              label="Email"
              type="email"
              fullWidth
              margin="normal"
              {...register('email')}
              error={!!errors.email}
              helperText={errors.email?.message}
              autoFocus
            />
            <Mui.TextField
              label="Password"
              type="password"
              fullWidth
              margin="normal"
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message}
            />
            <Mui.Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={isSubmitting}
              sx={{ mt: 3 }}
            >
              {isSubmitting ? <Mui.CircularProgress size={24} /> : 'Sign In'}
            </Mui.Button>
          </Mui.Box>

          <Mui.Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
            Default admin: admin@moviewiki.com / Admin@123
          </Mui.Typography>
        </Mui.CardContent>
      </Mui.Card>
    </Mui.Box>
  );
}
