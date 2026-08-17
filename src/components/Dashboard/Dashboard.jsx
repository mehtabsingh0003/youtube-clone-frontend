import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import ProfileAvatar from '../ProfileAvatar';
import VideoCard from '../VideoCard';

const Dashboard = () => {
  const { user } = useAuth();

  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadVideos = useCallback(async () => {
    try {
      setIsLoading(true);

      const { data } = await api.get(
        '/video/my-videos'
      );

      setVideos(data?.videos || []);
    } catch (error) {
      console.error(
        'Failed to load dashboard videos:',
        error
      );

      setVideos([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  // ========================================
  // Dashboard Statistics
  // ========================================

  const videoCount = videos.length;

  const totalLikes = videos.reduce(
    (total, video) =>
      total + (Number(video.likes) || 0),
    0
  );

  const totalViews = videos.reduce(
    (total, video) =>
      total + (Number(video.views) || 0),
    0
  );

  const subscribers = Number(
    user?.subscribers || 0
  );

  const metrics = [
    {
      name: 'Videos',
      value: videoCount.toLocaleString(),
      icon: '▶',
    },
    {
      name: 'Subscribers',
      value: subscribers.toLocaleString(),
      icon: '♟',
    },
    {
      name: 'Likes',
      value: totalLikes.toLocaleString(),
      icon: '♥',
    },
    {
      name: 'Views',
      value: totalViews.toLocaleString(),
      icon: '◉',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      {/* ====================================
          Welcome Header
          ==================================== */}

      <div className="rounded-3xl border border-zinc-800 bg-[#181818] p-5 sm:p-7">

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

          {/* Profile */}

          <div className="flex items-center gap-4">

            <ProfileAvatar
              src={user?.logoUrl}
              name={
                user?.channelName ||
                'Creator'
              }
              className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-red-600 object-cover text-xl font-bold text-white sm:h-20 sm:w-20"
            />

            <div>

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Channel overview
              </p>

              <h1 className="mt-2 text-2xl font-black sm:text-3xl">
                Welcome back,{' '}
                {user?.channelName ||
                  'Creator'}
              </h1>

              <p className="mt-1 text-sm text-zinc-400">
                Create, publish and grow
                your channel.
              </p>

            </div>

          </div>

          {/* Upload */}

          <Link
            to="/upload"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-500 active:scale-[0.98]"
          >
            <span className="text-lg">
              +
            </span>

            Upload video
          </Link>

        </div>

      </div>


      {/* ====================================
          Metrics
          ==================================== */}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {metrics.map(
          ({
            name,
            value,
            icon,
          }) => (
            <article
              key={name}
              className="group rounded-2xl border border-zinc-800 bg-[#181818] p-5 transition hover:-translate-y-0.5 hover:border-zinc-700"
            >

              <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-zinc-400">
                  {name}
                </p>

                <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-900 text-sm text-zinc-300 transition group-hover:bg-red-500/10 group-hover:text-red-400">
                  {icon}
                </span>

              </div>

              <strong className="mt-4 block text-3xl font-black text-white">
                {isLoading
                  ? '...'
                  : value}
              </strong>

            </article>
          )
        )}

      </div>


      {/* ====================================
          Recent Videos
          ==================================== */}

      {!isLoading && videos.length > 0 && (
        <div className="mt-8">

          <div className="mb-5 flex items-center justify-between">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
                Creator Studio
              </p>

              <h2 className="mt-1 text-2xl font-black">
                Your videos
              </h2>
            </div>

            <Link
              to="/my-videos"
              className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              View all
            </Link>

          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {videos
              .slice(0, 4)
              .map((video) => (
                <VideoCard
                  key={video._id}
                  video={video}
                />
              ))}

          </div>

        </div>
      )}


      {/* ====================================
          Empty Creator CTA
          ==================================== */}

      {!isLoading && videos.length === 0 && (
        <div className="relative mt-6 overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-br from-red-600/25 via-[#181818] to-zinc-950 p-6 sm:p-8">

          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-red-600/10 blur-3xl" />

          <div className="relative">

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
              Creator studio
            </p>

            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              Your next video starts here.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300">
              Upload your first video and
              share it with the our-tube
              community.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">

              <Link
                to="/upload"
                className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
              >
                Start uploading
              </Link>

              <Link
                to="/my-videos"
                className="inline-flex items-center justify-center rounded-2xl border border-zinc-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                View my videos
              </Link>

            </div>

          </div>

        </div>
      )}

    </section>
  );
};

export default Dashboard;