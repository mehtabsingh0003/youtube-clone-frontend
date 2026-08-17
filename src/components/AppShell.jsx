import { useState } from 'react';

import {
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import ProfileAvatar from './ProfileAvatar';


// ========================================
// Navigation Items
// ========================================

const navItems = [
  {
    to: '/dashboard',
    label: 'Home',
    icon: '⌂',
  },
  {
    to: '/my-videos',
    label: 'My videos',
    icon: '▶',
  },
  {
    to: '/upload',
    label: 'Upload',
    icon: '+',
  },
];


// ========================================
// App Shell
// ========================================

const AppShell = () => {
  const [isOpen, setIsOpen] =
    useState(false);

  const {
    user,
    logout,
  } = useAuth();

  const navigate =
    useNavigate();


  // ========================================
  // Close Mobile Navigation
  // ========================================

  const closeNav = () => {
    setIsOpen(false);
  };


  // ========================================
  // Logout
  // ========================================

  const signOut = () => {
    logout();

    closeNav();

    navigate('/login', {
      replace: true,
    });
  };


  // ========================================
  // User Data
  // ========================================

  const channelName =
    user?.channelName ||
    'Creator';

  const logoUrl =
    user?.logoUrl ||
    '';

  const subscribers =
    Number(
      user?.subscribers || 0
    ).toLocaleString();


  // ========================================
  // UI
  // ========================================

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">


      {/* ====================================
          Header
          ==================================== */}

      <header className="sticky top-0 z-50 flex h-16 items-center border-b border-zinc-800 bg-[#0f0f0f]/95 px-4 backdrop-blur-md md:px-6">

        {/* Mobile Menu */}

        <button
          type="button"
          onClick={() =>
            setIsOpen(true)
          }
          aria-label="Open navigation"
          aria-expanded={isOpen}
          className="mr-3 grid h-10 w-10 place-items-center rounded-full text-xl text-zinc-300 transition hover:bg-zinc-800 hover:text-white md:hidden"
        >
          ☰
        </button>


        {/* Logo */}

        <NavLink
          to="/dashboard"
          className="flex shrink-0 items-center gap-2 text-xl font-black"
        >

          <span className="grid h-9 w-9 place-items-center rounded-xl bg-red-600 text-sm text-white shadow-lg shadow-red-600/20">
            ▶
          </span>

          <span>
            our
            <span className="text-red-500">
              -tube
            </span>
          </span>

        </NavLink>


        {/* ==================================
            Header User
            ================================== */}

        <div className="ml-auto flex items-center gap-3">

          <div className="hidden text-right sm:block">

            <p className="max-w-40 truncate text-sm font-semibold text-white">
              {channelName}
            </p>

            <p className="text-xs text-zinc-500">
              Your channel
            </p>

          </div>


          <NavLink
            to="/dashboard"
            aria-label="Open channel dashboard"
          >
            <ProfileAvatar
              src={logoUrl}
              name={channelName}
              className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-red-600 object-cover text-sm font-bold text-white ring-2 ring-transparent transition hover:ring-red-500/50"
            />
          </NavLink>

        </div>

      </header>


      {/* ====================================
          Sidebar
          ==================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-[60] w-64 border-r border-zinc-800 bg-[#151515] p-4 transition-transform duration-200 ease-out md:translate-x-0 ${
          isOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >

        {/* Mobile Sidebar Header */}

        <div className="mb-8 flex items-center justify-between md:hidden">

          <span className="font-bold">
            Menu
          </span>

          <button
            type="button"
            onClick={closeNav}
            aria-label="Close navigation"
            className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>

        </div>


        {/* ==================================
            User Profile
            ================================== */}

        <NavLink
          to="/dashboard"
          onClick={closeNav}
          className="mb-6 block rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700 hover:bg-zinc-900"
        >

          <ProfileAvatar
            src={logoUrl}
            name={channelName}
            className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-red-600 object-cover text-lg font-bold text-white"
          />

          <p className="mt-3 truncate font-bold text-white">
            {channelName}
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            {subscribers}{' '}
            subscribers
          </p>

        </NavLink>


        {/* ==================================
            Navigation
            ================================== */}

        <nav
          className="grid gap-1.5"
          aria-label="Main navigation"
        >

          {navItems.map(
            ({
              to,
              label,
              icon,
            }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeNav}
                className={({ isActive }) =>
                  `group flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-white text-black shadow-lg'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                  }`
                }
              >

                <span className="grid w-5 place-items-center text-lg">
                  {icon}
                </span>

                <span>
                  {label}
                </span>

              </NavLink>
            )
          )}

        </nav>


        {/* ==================================
            Divider
            ================================== */}

        <div className="my-6 border-t border-zinc-800" />


        {/* ==================================
            Channel Info
            ================================== */}

        <div className="rounded-xl bg-zinc-900/40 px-4 py-3">

          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
            Channel
          </p>

          <p className="mt-1 truncate text-sm text-zinc-400">
            {channelName}
          </p>

        </div>


        {/* ==================================
            Logout
            ================================== */}

        <button
          type="button"
          onClick={signOut}
          className="absolute bottom-6 left-4 right-4 flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >

          <span className="text-lg">
            ↪
          </span>

          <span>
            Log out
          </span>

        </button>

      </aside>


      {/* ====================================
          Mobile Overlay
          ==================================== */}

      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeNav}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[1px] md:hidden"
        />
      )}


      {/* ====================================
          Main Content
          ==================================== */}

      <main className="min-h-[calc(100vh-4rem)] md:ml-64">
        <Outlet />
      </main>

    </div>
  );
};

export default AppShell;