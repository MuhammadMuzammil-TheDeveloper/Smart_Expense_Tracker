import { RouterProvider } from 'react-router/dom';
import AuthProvider from './features/auth/context/AuthProvider.jsx';
import { usePointerTilt } from './hooks/usePointerTilt.js';
import { router } from './routes/router.jsx';

const App = () => {
  usePointerTilt();

  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
};

export default App;
