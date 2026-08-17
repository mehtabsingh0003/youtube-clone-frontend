import { Link } from 'react-router-dom';
import ProfileAvatar from './ProfileAvatar';

// ========================================
// Format Views
// ========================================

const formatViews = (views = 0) => {
  const value = Number(views) || 0;

  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return value.toString();
};


// ========================================
// Format Date
// ========================================

const formatDate = (date) => {
  if (!date) {
    return '';
  }

  const createdDate = new Date(date);

  if (Number.isNaN(createdDate.getTime())) {
    return '';
  }

  const now = new Date();

  const difference =
    now.getTime() -
    createdDate.getTime();

  const seconds = Math.floor(
    difference / 1000
  );

  const minutes = Math.floor(
    seconds / 60
  );

  const hours = Math.floor(
    minutes / 60
  );

  const days = Math.floor(
    hours / 24
  );

  if (seconds < 60) {
    return 'Just now';
  }

  if (minutes < 60) {
    return `${minutes} ${
      minutes === 1
        ? 'minute'
        : 'minutes'
    } ago`;
  }

  if (hours < 24) {
    return `${hours} ${
      hours === 1
        ? 'hour'
        : 'hours'
    } ago`;
  }

  if (days < 7) {
    return `${days} ${
      days === 1
        ? 'day'
        : 'days'
    } ago`;
  }

  return createdDate.toLocaleDateString(
    'en-IN',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );
};


// ========================================
// Video Card
// ========================================

const VideoCard = ({ video }) => {
  if (!video) {
    return null;
  }

  const channelName =
    video.owner?.channelName ||
    'Unknown channel';

  const logoUrl =
    video.owner?.logoUrl || '';

  const title =
    video.title ||
    'Untitled video';

  const views =
    formatViews(video.views);

  const uploadDate =
    formatDate(video.createdAt);

  return (
    <article className="group min-w-0">

      {/* ====================================
          Thumbnail
          ==================================== */}

      <Link
        to={`/video/${video._id}`}
        className="block overflow-hidden rounded-xl bg-zinc-900"
      >
        <div className="relative aspect-video overflow-hidden">

          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-800 text-sm text-zinc-500">
              No thumbnail
            </div>
          )}

          {/* ==================================
              Play Overlay
              ================================== */}

          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition duration-300 group-hover:bg-black/20">

            <div className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-black/75 text-white opacity-0 shadow-xl transition duration-300 group-hover:scale-100 group-hover:opacity-100">

              <svg
                viewBox="0 0 24 24"
                className="ml-0.5 h-6 w-6 fill-current"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>

            </div>

          </div>

        </div>
      </Link>


      {/* ====================================
          Video Information
          ==================================== */}

      <div className="mt-3 flex gap-3">

        {/* ==================================
            Channel Avatar
            ================================== */}

        <Link
          to={`/video/${video._id}`}
          className="shrink-0"
        >
          <ProfileAvatar
            src={logoUrl}
            name={channelName}
            className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-zinc-700 object-cover text-sm font-bold text-white"
          />
        </Link>


        {/* ==================================
            Details
            ================================== */}

        <div className="min-w-0 flex-1">

          {/* Title */}

          <Link
            to={`/video/${video._id}`}
            className="block"
          >
            <h2 className="line-clamp-2 text-sm font-bold leading-5 text-zinc-100 transition-colors group-hover:text-white">
              {title}
            </h2>
          </Link>


          {/* Channel Name */}

          <Link
            to={`/video/${video._id}`}
            className="mt-1 block truncate text-sm text-zinc-400 transition-colors hover:text-zinc-200"
          >
            {channelName}
          </Link>


          {/* Views + Date */}

          <div className="mt-1 flex items-center gap-1 text-xs text-zinc-500">

            <span>
              {views} views
            </span>

            {uploadDate && (
              <>
                <span>•</span>

                <span>
                  {uploadDate}
                </span>
              </>
            )}

          </div>

        </div>

      </div>

    </article>
  );
};

export default VideoCard;