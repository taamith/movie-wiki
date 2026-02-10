import React from 'react';
import ReactDOM from 'react-dom/client';
import * as Mui from '@/shared/ui/mui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/shared/contexts/AuthContext';
import { SnackbarProvider } from '@/shared/components/SnackbarProvider';
import theme from '@/theme';
import App from '@/App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Mui.ThemeProvider theme={theme}>
        <Mui.CssBaseline />
        <SnackbarProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </SnackbarProvider>
      </Mui.ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
