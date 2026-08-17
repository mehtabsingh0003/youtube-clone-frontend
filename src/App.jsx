import {
  Navigate,
  RouterProvider,
  createBrowserRouter,
} from 'react-router-dom';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import {
  AuthProvider,
  useAuth,
} from './context/AuthContext';

import AppShell from './components/AppShell';

import Login from './components/Login';
import Signup from './components/Signup';

import Dashboard from './components/Dashboard/Dashboard';
import Home from './components/Dashboard/Home';

import UploadVideo from './components/UploadVideo';
import VideoPlayer from './components/VideoPlayer';


// ========================================
// Protected Route
// ========================================

const ProtectedRoute = () => {
  const {
    user,
    isLoading,
  } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] text-white">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-zinc-800 border-t-red-600" />

          <p className="mt-4 text-sm text-zinc-500">
            Loading your channel...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return <AppShell />;
};


// ========================================
// Router
// ========================================

const router = createBrowserRouter([
  // Home
  {
    path: '/',
    element: (
      <Navigate
        to="/dashboard"
        replace
      />
    ),
  },

  // Authentication
  {
    path: '/login',
    Component: Login,
  },

  {
    path: '/signup',
    Component: Signup,
  },

  // Protected Application
  {
    element: <ProtectedRoute />,

    children: [
      {
        path: '/dashboard',
        Component: Dashboard,
      },

      {
        path: '/my-videos',
        Component: Home,
      },

      // IMPORTANT:
      // Use element instead of Component
      {
        path: '/upload',
        element: <UploadVideo />,
      },

      {
        path: '/video/:videoId',
        Component: VideoPlayer,
      },
    ],
  },
]);


// ========================================
// App
// ========================================

const App = () => {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0f0f0f] text-white">

        <RouterProvider router={router} />

        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="dark"
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          toastClassName="!rounded-2xl !border !border-zinc-800 !bg-[#212121] !text-white"
        />

      </div>
    </AuthProvider>
  );
};

export default App;