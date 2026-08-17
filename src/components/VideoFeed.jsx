import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import api from '../services/api';
import VideoCard from './VideoCard';

const VideoFeed = () => {
  const [videos, setVideos] = useState([]);
  const [status, setStatus] =
    useState('loading');

  const [selectedCategory, setSelectedCategory] =
    useState('');

  const [searchQuery, setSearchQuery] =
    useState('');

  // ========================================
  // Load Videos
  // ========================================

  const loadVideos = useCallback(
    async () => {
      try {
        setStatus('loading');

        const { data } =
          await api.get('/video/all');

        setVideos(data.videos || []);
        setStatus('ready');

      } catch (error) {
        console.error(
          'Error loading videos:',
          error
        );

        setStatus('error');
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

  // ========================================
  // Categories
  // ========================================

  const categories = useMemo(() => {
    return [
      ...new Set(
        videos
          .map((video) => video.category)
          .filter(Boolean)
      ),
    ];
  }, [videos]);

  // ========================================
  // Search + Category Filter
  // ========================================

  const filteredVideos = useMemo(() => {
    const query =
      searchQuery.trim().toLowerCase();

    return videos.filter((video) => {
      const matchesCategory =
        !selectedCategory ||
        video.category === selectedCategory;

      if (!query) {
        return matchesCategory;
      }

      const title =
        video.title?.toLowerCase() || '';

      const description =
        video.description?.toLowerCase() || '';

      const tags =
        video.tags || [];

      const matchesSearch =
        title.includes(query) ||
        description.includes(query) ||
        tags.some((tag) =>
          String(tag)
            .toLowerCase()
            .includes(query)
        );

      return (
        matchesCategory &&
        matchesSearch
      );
    });
  }, [
    videos,
    selectedCategory,
    searchQuery,
  ]);

  // ========================================
  // Loading
  // ========================================

  if (status === 'loading') {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="mb-8">
          <div className="h-3 w-24 animate-pulse rounded bg-zinc-800" />

          <div className="mt-3 h-9 w-56 animate-pulse rounded bg-zinc-800" />
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {Array.from({
            length: 8,
          }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse"
            >
              <div className="aspect-video rounded-2xl bg-zinc-900" />

              <div className="mt-3 flex gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-zinc-900" />

                <div className="flex-1 space-y-2">
                  <div className="h-4 w-5/6 rounded bg-zinc-900" />

                  <div className="h-3 w-2/5 rounded bg-zinc-900" />

                  <div className="h-3 w-1/3 rounded bg-zinc-900" />
                </div>
              </div>
            </div>
          ))}

        </div>
      </section>
    );
  }

  // ========================================
  // Error
  // ========================================

  if (status === 'error') {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-xl rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center">

          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-500/10 text-xl font-bold text-red-400">
            !
          </div>

          <h2 className="mt-4 text-lg font-bold text-white">
            Could not load videos
          </h2>

          <p className="mt-2 text-sm text-red-300">
            We couldn't connect to the video
            service.
          </p>

          <button
            type="button"
            onClick={loadVideos}
            className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-zinc-200"
          >
            Try again
          </button>

        </div>

      </section>
    );
  }

  // ========================================
  // Main UI
  // ========================================

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      {/* ====================================
          Header
          ==================================== */}

      <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            Discover
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            Latest videos
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Discover the latest videos
            from the our-tube community.
          </p>
        </div>

        <button
          type="button"
          onClick={loadVideos}
          className="w-fit rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
        >
          ↻ Refresh
        </button>

      </div>


      {/* ====================================
          Search + Filter
          ==================================== */}

      <div className="mb-8 rounded-2xl border border-zinc-800 bg-[#181818] p-4">

        <div className="grid gap-4 md:grid-cols-[1fr_auto]">

          {/* Search */}

          <div>
            <label
              htmlFor="video-search"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              Search
            </label>

            <input
              id="video-search"
              type="search"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
              placeholder="Search videos, descriptions or tags..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            />
          </div>


          {/* Category */}

          <div className="md:min-w-52">

            <label
              htmlFor="video-category"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              Category
            </label>

            <select
              id="video-category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(
                  e.target.value
                )
              }
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-red-500"
            >
              <option value="">
                All Categories
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                )
              )}
            </select>

          </div>

        </div>

      </div>


      {/* ====================================
          Results
          ==================================== */}

      <div className="mb-5 flex items-center justify-between">

        <p className="text-sm text-zinc-500">
          {filteredVideos.length}{' '}
          {filteredVideos.length === 1
            ? 'video'
            : 'videos'}
        </p>

        {(searchQuery ||
          selectedCategory) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('');
            }}
            className="text-sm font-semibold text-zinc-400 transition hover:text-white"
          >
            Clear filters
          </button>
        )}

      </div>


      {/* ====================================
          No Videos
          ==================================== */}

      {!videos.length && (
        <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-20 text-center">

          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-zinc-900 text-2xl">
            ▶
          </div>

          <h2 className="mt-5 text-xl font-bold text-white">
            No videos have been uploaded yet
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Be the first creator to upload
            a video.
          </p>

          <Link
            to="/upload"
            className="mt-6 inline-flex rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-500"
          >
            Upload a video
          </Link>

        </div>
      )}


      {/* ====================================
          No Search Results
          ==================================== */}

      {videos.length > 0 &&
        filteredVideos.length === 0 && (
          <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-20 text-center">

            <h2 className="text-xl font-bold text-white">
              No matching videos
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Try another search term or
              category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
              }}
              className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-zinc-200"
            >
              Clear filters
            </button>

          </div>
        )}


      {/* ====================================
          Video Grid
          ==================================== */}

      {filteredVideos.length > 0 && (
        <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {filteredVideos.map(
            (video) => (
              <VideoCard
                key={video._id}
                video={video}
              />
            )
          )}

        </div>
      )}

    </section>
  );
};

export default VideoFeed;