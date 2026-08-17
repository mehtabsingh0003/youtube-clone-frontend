import {
  useEffect,
  useState,
} from 'react';

import {
  Link,
  useNavigate,
} from 'react-router-dom';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [error, setError] =
    useState('');

  const [isLoading, setIsLoading] =
    useState(false);

  // ========================================
  // PUBLIC VIDEOS
  // ========================================

  const [videos, setVideos] =
    useState([]);

  const [videosLoading, setVideosLoading] =
    useState(true);

  const [videosError, setVideosError] =
    useState('');

  const { login } = useAuth();

  const navigate = useNavigate();


  // ========================================
  // LOAD ALL PUBLIC VIDEOS
  // ========================================

  useEffect(() => {
    const loadVideos = async () => {
      try {
        setVideosLoading(true);
        setVideosError('');

        const { data } =
          await api.get('/video/all');

        setVideos(
          data?.videos || []
        );

      } catch (err) {
        console.error(
          'Failed to load public videos:',
          err
        );

        setVideosError(
          err.response?.data?.message ||
            'Could not load videos.'
        );

      } finally {
        setVideosLoading(false);
      }
    };

    loadVideos();
  }, []);


  // ========================================
  // LOGIN
  // ========================================

  const submit = async (e) => {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError(
        'Email and password are required.'
      );
      return;
    }

    try {
      setIsLoading(true);
      setError('');

      const { data } =
        await api.post(
          '/user/login',
          {
            email: cleanEmail,
            password,
          }
        );

      console.log(
        'LOGIN RESPONSE:',
        data
      );

      if (!data.token) {
        setError(
          'Login failed: token was not received.'
        );
        return;
      }

      login(
        data.token,
        {
          _id: data._id,
          channelName:
            data.channelName,
          email: data.email,
          phone: data.phone,
          logoUrl:
            data.logoUrl,
          logoId:
            data.logoId,
          subscribers:
            data.subscribers || 0,
          subscribedChannels:
            data.subscribedChannels || [],
        }
      );

      navigate(
        '/dashboard',
        {
          replace: true,
        }
      );

    } catch (err) {
      console.error(
        'LOGIN ERROR:',
        err
      );

      setError(
        err.response?.data?.message ||
          'Could not sign in. Please try again.'
      );

    } finally {
      setIsLoading(false);
    }
  };


  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white">

      {/* =====================================================
          LOGIN SECTION
          ===================================================== */}

      <section className="px-4 py-8 sm:px-6 lg:px-8">

        <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center lg:grid-cols-2 lg:gap-16">

          {/* ================================================
              LEFT SIDE
              ================================================ */}

          <div className="hidden lg:block">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-300">

              <span className="h-2 w-2 rounded-full bg-red-500" />

              Welcome to our-tube

            </div>


            <h1 className="max-w-xl text-5xl font-black leading-tight">

              Watch, create and share your world.

            </h1>


            <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-400">

              Sign in to manage your channel,
              upload videos and interact with
              your audience.

            </p>


            <div className="mt-10 grid grid-cols-3 gap-3">

              {[
                'Your channel',
                'Upload videos',
                'Join discussions',
              ].map((item) => (

                <div
                  key={item}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm font-medium text-zinc-300"
                >
                  {item}
                </div>

              ))}

            </div>

          </div>


          {/* ================================================
              LOGIN FORM
              ================================================ */}

          <form
            onSubmit={submit}
            className="mx-auto w-full max-w-md rounded-3xl border border-zinc-800 bg-[#181818] p-6 shadow-2xl shadow-black/30 sm:p-8"
          >

            {/* LOGO */}

            <Link
              to="/"
              className="mb-8 flex items-center gap-2 text-2xl font-black"
            >

              <span className="grid h-9 w-9 place-items-center rounded-xl bg-red-600 text-sm">

                ▶

              </span>

              <span>
                our
                <span className="text-red-500">
                  -tube
                </span>
              </span>

            </Link>


            {/* HEADING */}

            <h2 className="text-3xl font-bold">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Sign in to continue to your channel.
            </p>


            {/* ERROR */}

            {error && (
              <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}


            {/* INPUTS */}

            <div className="mt-7 space-y-5">

              {/* EMAIL */}

              <label className="block">

                <span className="mb-2 block text-sm font-medium text-zinc-300">
                  Email
                </span>

                <input
                  required
                  autoComplete="email"
                  type="email"
                  value={email}
                  disabled={isLoading}
                  onChange={(e) => {
                    setEmail(
                      e.target.value
                    );

                    if (error) {
                      setError('');
                    }
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                />

              </label>


              {/* PASSWORD */}

              <label className="block">

                <span className="mb-2 block text-sm font-medium text-zinc-300">
                  Password
                </span>

                <input
                  required
                  autoComplete="current-password"
                  type="password"
                  value={password}
                  disabled={isLoading}
                  onChange={(e) => {
                    setPassword(
                      e.target.value
                    );

                    if (error) {
                      setError('');
                    }
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                />

              </label>


              {/* BUTTON */}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-2xl bg-red-600 py-3.5 font-bold text-white transition hover:bg-red-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >

                {isLoading
                  ? 'Signing in...'
                  : 'Sign in'}

              </button>

            </div>


            {/* SIGNUP */}

            <p className="mt-7 text-center text-sm text-zinc-400">

              New here?{' '}

              <Link
                to="/signup"
                className="font-semibold text-red-400 transition hover:text-red-300"
              >
                Create an account
              </Link>

            </p>

          </form>

        </div>

      </section>


      {/* =====================================================
          PUBLIC VIDEO SECTION
          ===================================================== */}

      <section className="border-t border-zinc-800/80 bg-[#0f0f0f] px-4 py-12 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-7xl">

          {/* HEADER */}

          <div className="mb-8 flex items-end justify-between">

            <div>

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Explore
              </p>

              <h2 className="mt-2 text-3xl font-black sm:text-4xl">
                Latest videos
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Watch videos from the our-tube community.
              </p>

            </div>

          </div>


          {/* =================================================
              LOADING
              ================================================= */}

          {videosLoading && (

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {[1, 2, 3, 4].map(
                (item) => (

                  <div
                    key={item}
                    className="animate-pulse"
                  >

                    <div className="aspect-video rounded-2xl bg-zinc-900" />

                    <div className="mt-4 flex gap-3">

                      <div className="h-10 w-10 shrink-0 rounded-full bg-zinc-900" />

                      <div className="flex-1 space-y-2">

                        <div className="h-4 w-5/6 rounded bg-zinc-900" />

                        <div className="h-3 w-2/5 rounded bg-zinc-900" />

                        <div className="h-3 w-1/3 rounded bg-zinc-900" />

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}


          {/* =================================================
              ERROR
              ================================================= */}

          {!videosLoading &&
            videosError && (

              <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center">

                <p className="text-sm text-red-300">
                  {videosError}
                </p>

              </div>

            )}


          {/* =================================================
              NO VIDEOS
              ================================================= */}

          {!videosLoading &&
            !videosError &&
            videos.length === 0 && (

              <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/30 p-16 text-center">

                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-zinc-900 text-2xl">
                  ▶
                </div>

                <h3 className="mt-5 text-xl font-bold">
                  No videos yet
                </h3>

                <p className="mt-2 text-sm text-zinc-500">
                  Videos uploaded to our-tube will appear here.
                </p>

              </div>

            )}


          {/* =================================================
              VIDEO GRID
              ================================================= */}

          {!videosLoading &&
            !videosError &&
            videos.length > 0 && (

              <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {videos.map(
                  (video) => (

                    <Link
                      key={video._id}
                      to={`/video/${video._id}`}
                      className="group min-w-0"
                    >

                      {/* THUMBNAIL */}

                      <div className="relative aspect-video overflow-hidden rounded-2xl bg-zinc-900">

                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />


                        {/* PLAY BUTTON */}

                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">

                          <span className="grid h-12 w-12 scale-75 place-items-center rounded-full bg-red-600 text-white opacity-0 shadow-xl transition duration-200 group-hover:scale-100 group-hover:opacity-100">

                            ▶

                          </span>

                        </div>

                      </div>


                      {/* DETAILS */}

                      <div className="mt-3 flex gap-3">

                        {/* CHANNEL LOGO */}

                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-zinc-800">

                          {video.owner?.logoUrl ? (

                            <img
                              src={video.owner.logoUrl}
                              alt={
                                video.owner.channelName ||
                                'Channel'
                              }
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />

                          ) : (

                            <div className="grid h-full w-full place-items-center bg-red-600 text-sm font-bold text-white">

                              {(
                                video.owner?.channelName ||
                                'C'
                              )
                                .charAt(0)
                                .toUpperCase()}

                            </div>

                          )}

                        </div>


                        {/* TEXT */}

                        <div className="min-w-0">

                          <h3 className="line-clamp-2 text-sm font-bold leading-5 text-white transition group-hover:text-red-400">

                            {video.title}

                          </h3>


                          <p className="mt-1 truncate text-sm text-zinc-400">

                            {video.owner?.channelName ||
                              'Unknown channel'}

                          </p>


                          <p className="text-xs text-zinc-500">

                            {Number(
                              video.views || 0
                            ).toLocaleString()}

                            {' views'}

                            {' • '}

                            {Number(
                              video.likes || 0
                            ).toLocaleString()}

                            {' likes'}

                          </p>

                        </div>

                      </div>

                    </Link>

                  )
                )}

              </div>

            )}

        </div>

      </section>

    </main>
  );
};

export default Login;