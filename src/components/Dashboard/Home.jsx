import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import api from '../../services/api';
import VideoCard from '../VideoCard';

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] =
    useState(true);
  const [error, setError] = useState('');

  // ========================================
  // Load My Videos
  // ========================================

  const loadVideos = useCallback(
    async () => {
      try {
        setIsLoading(true);
        setError('');

        const { data } =
          await api.get('/video/my-videos');

        setVideos(data.videos || []);
      } catch (err) {
        console.error(
          'Error loading my videos:',
          err
        );

        setError(
          err.response?.data?.message ||
            'Could not load your videos.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // ========================================
  // Initial Load
  // ========================================

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      {/* ====================================
          Page Header
          ==================================== */}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            Creator Studio
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            My videos
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Manage and view all the videos
            uploaded to your channel.
          </p>
        </div>

        {/* Actions */}

        {!isLoading && (
          <div className="flex gap-3">

            <button
              type="button"
              onClick={loadVideos}
              className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              ↻ Refresh
            </button>

            <Link
              to="/upload"
              className="rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-500"
            >
              + Upload
            </Link>

          </div>
        )}

      </div>


      {/* ====================================
          Loading State
          ==================================== */}

      {isLoading && (
        <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {[1, 2, 3, 4, 5, 6, 7, 8].map(
            (item) => (
              <div
                key={item}
                className="animate-pulse"
              >

                {/* Thumbnail */}

                <div className="aspect-video rounded-2xl bg-zinc-900" />

                {/* Details */}

                <div className="mt-3 flex gap-3">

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


      {/* ====================================
          Error State
          ==================================== */}

      {error && !isLoading && (
        <div className="mx-auto max-w-xl rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center">

          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-500/10 text-xl text-red-400">
            !
          </div>

          <h2 className="mt-4 text-lg font-bold text-white">
            Could not load your videos
          </h2>

          <p className="mt-2 text-sm text-red-300">
            {error}
          </p>

          <button
            type="button"
            onClick={loadVideos}
            className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-zinc-200"
          >
            Try again
          </button>

        </div>
      )}


      {/* ====================================
          Empty State
          ==================================== */}

      {!isLoading &&
        !error &&
        !videos.length && (
          <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-20 text-center">

            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-zinc-900 text-2xl">
              ▶
            </div>

            <h2 className="mt-5 text-xl font-bold text-white">
              You haven't uploaded any videos
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Upload your first video and
              start building your channel.
            </p>

            <Link
              to="/upload"
              className="mt-6 inline-flex rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-500"
            >
              Upload your first video
            </Link>

          </div>
        )}


      {/* ====================================
          Video Grid
          ==================================== */}

      {!isLoading &&
        !error &&
        videos.length > 0 && (
          <>
            <div className="mb-5 flex items-center justify-between">

              <p className="text-sm text-zinc-500">
                {videos.length}{' '}
                {videos.length === 1
                  ? 'video'
                  : 'videos'}
              </p>

            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {videos.map((video) => (
                <VideoCard
                  key={video._id}
                  video={video}
                />
              ))}

            </div>
          </>
        )}

    </section>
  );
};

export default Home;