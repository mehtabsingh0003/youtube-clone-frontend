import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';

import { toast } from 'react-toastify';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';
import ProfileAvatar from './ProfileAvatar';

const VideoPlayer = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();

  const {
    user,
    refreshProfile,
  } = useAuth();

  const [video, setVideo] = useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [liked, setLiked] =
    useState(false);

  const [disliked, setDisliked] =
    useState(false);

  const [likes, setLikes] =
    useState(0);

  const [dislikes, setDislikes] =
    useState(0);

  const [views, setViews] =
    useState(0);

  const [isLikeLoading, setIsLikeLoading] =
    useState(false);

  const [isDislikeLoading, setIsDislikeLoading] =
    useState(false);

  const [isSubscribeLoading, setIsSubscribeLoading] =
    useState(false);


  // =====================================================
  // LOAD VIDEO
  // =====================================================

  const loadVideo = useCallback(
    async () => {
      if (!videoId) {
        setError('Video id is missing.');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');

        const { data } =
          await api.get(
            `/video/${videoId}`
          );

        const loadedVideo =
          data?.video;

        if (!loadedVideo) {
          throw new Error(
            'Video not found'
          );
        }

        setVideo(loadedVideo);

        setLikes(
          Number(
            loadedVideo.likes
          ) || 0
        );

        setDislikes(
          Number(
            loadedVideo.dislikes
          ) || 0
        );

        setViews(
          Number(
            loadedVideo.views
          ) || 0
        );

        // ==========================================
        // Current user's like/dislike state
        // ==========================================

        const currentUserId =
          user?._id?.toString();

        if (currentUserId) {

          setLiked(
            (loadedVideo.likedBy || [])
              .some(
                (id) =>
                  id?.toString() ===
                  currentUserId
              )
          );

          setDisliked(
            (loadedVideo.dislikedBy || [])
              .some(
                (id) =>
                  id?.toString() ===
                  currentUserId
              )
          );
        }

      } catch (err) {

        console.error(
          'Failed to load video:',
          err
        );

        setError(
          err.response?.data?.message ||
            'Could not load this video.'
        );

      } finally {

        setIsLoading(false);
      }
    },
    [
      videoId,
      user?._id,
    ]
  );


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadVideo();
  }, [loadVideo]);


  // =====================================================
  // ADD VIEW
  // =====================================================

  useEffect(() => {

    if (
      !videoId ||
      !video
    ) {
      return;
    }

    const addView =
      async () => {

        try {

          const { data } =
            await api.put(
              `/video/view/${videoId}`
            );

          if (
            typeof data?.views ===
            'number'
          ) {
            setViews(
              data.views
            );
          }

        } catch (err) {

          console.error(
            'Failed to record view:',
            err
          );
        }
      };

    addView();

  }, [
    videoId,
    video,
  ]);


  // =====================================================
  // LIKE
  // =====================================================

  const handleLike =
    async () => {

      if (!user) {

        toast.error(
          'Please login to like this video.'
        );

        return;
      }

      if (
        isLikeLoading ||
        isDislikeLoading
      ) {
        return;
      }

      try {

        setIsLikeLoading(true);

        const { data } =
          await api.put(
            `/video/like/${videoId}`
          );

        setLiked(
          Boolean(data?.liked)
        );

        setDisliked(false);

        setLikes(
          Number(
            data?.likes
          ) || 0
        );

        setDislikes(
          Number(
            data?.dislikes
          ) || 0
        );

      } catch (err) {

        console.error(
          'Like error:',
          err
        );

        toast.error(
          err.response?.data?.message ||
            'Could not like video.'
        );

      } finally {

        setIsLikeLoading(false);
      }
    };


  // =====================================================
  // DISLIKE
  // =====================================================

  const handleDislike =
    async () => {

      if (!user) {

        toast.error(
          'Please login to dislike this video.'
        );

        return;
      }

      if (
        isLikeLoading ||
        isDislikeLoading
      ) {
        return;
      }

      try {

        setIsDislikeLoading(true);

        const { data } =
          await api.put(
            `/video/dislike/${videoId}`
          );

        setDisliked(
          Boolean(
            data?.disliked
          )
        );

        setLiked(false);

        setLikes(
          Number(
            data?.likes
          ) || 0
        );

        setDislikes(
          Number(
            data?.dislikes
          ) || 0
        );

      } catch (err) {

        console.error(
          'Dislike error:',
          err
        );

        toast.error(
          err.response?.data?.message ||
            'Could not dislike video.'
        );

      } finally {

        setIsDislikeLoading(false);
      }
    };


  // =====================================================
  // SUBSCRIBE / UNSUBSCRIBE
  // =====================================================

  const handleSubscribe =
    async () => {

      if (!user) {

        toast.error(
          'Please login to subscribe.'
        );

        return;
      }

      if (
        !video?.owner?._id
      ) {
        return;
      }

      const ownerId =
        video.owner._id.toString();

      const currentUserId =
        user._id?.toString();

      // Don't allow subscribing to yourself

      if (
        ownerId ===
        currentUserId
      ) {
        return;
      }

      try {

        setIsSubscribeLoading(
          true
        );

        const subscribedChannels =
          user.subscribedChannels ||
          [];

        const isSubscribed =
          subscribedChannels.some(
            (id) =>
              id?.toString() ===
              ownerId
          );

        // ==========================================
        // UNSUBSCRIBE
        // ==========================================

        if (isSubscribed) {

          await api.put(
            `/user/unsubscribe/${ownerId}`
          );

          toast.success(
            'Unsubscribed successfully'
          );

        }

        // ==========================================
        // SUBSCRIBE
        // ==========================================

        else {

          await api.put(
            `/user/subscribe/${ownerId}`
          );

          toast.success(
            'Subscribed successfully'
          );
        }

        // Refresh logged-in user
        await refreshProfile();

      } catch (err) {

        console.error(
          'Subscription error:',
          err
        );

        toast.error(
          err.response?.data?.message ||
            'Could not update subscription.'
        );

      } finally {

        setIsSubscribeLoading(
          false
        );
      }
    };


  // =====================================================
  // CLOSE VIDEO
  // =====================================================

  const handleCloseVideo =
    () => {

      if (
        window.history.length > 1
      ) {
        navigate(-1);
      } else {
        navigate('/dashboard');
      }
    };


  // =====================================================
  // LOADING
  // =====================================================

  if (isLoading) {

    return (
      <section className="min-h-screen bg-[#0f0f0f] px-4 py-8 text-white">

        <div className="mx-auto max-w-7xl">

          <div className="aspect-video animate-pulse rounded-2xl bg-zinc-900" />

          <div className="mt-5 h-7 w-3/4 animate-pulse rounded bg-zinc-900" />

          <div className="mt-4 h-5 w-1/3 animate-pulse rounded bg-zinc-900" />

        </div>

      </section>
    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (
    error ||
    !video
  ) {

    return (
      <section className="min-h-screen bg-[#0f0f0f] px-4 py-10 text-white">

        <div className="mx-auto max-w-xl rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center">

          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-500/10 text-xl text-red-400">
            !
          </div>

          <h1 className="mt-4 text-xl font-bold">
            Video unavailable
          </h1>

          <p className="mt-2 text-sm text-red-300">
            {error ||
              'Video not found.'}
          </p>

          <button
            type="button"
            onClick={handleCloseVideo}
            className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black hover:bg-zinc-200"
          >
            Go back
          </button>

        </div>

      </section>
    );
  }


  // =====================================================
  // SUBSCRIPTION STATE
  // =====================================================

  const ownerId =
    video.owner?._id?.toString();

  const currentUserId =
    user?._id?.toString();

  const isOwnChannel =
    ownerId ===
    currentUserId;

  const isSubscribed =
    (user?.subscribedChannels || [])
      .some(
        (id) =>
          id?.toString() ===
          ownerId
      );


  // =====================================================
  // UI
  // =====================================================

  return (
    <section className="min-h-screen bg-[#0f0f0f] px-4 py-6 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">


        {/* =================================================
            VIDEO PLAYER
            ================================================= */}

        <div className="relative overflow-hidden rounded-2xl bg-black shadow-2xl">

          <video
            key={video.videoUrl}
            src={video.videoUrl}
            poster={video.thumbnailUrl}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-black object-contain"
          />


          {/* ================================================
              CLOSE / X BUTTON
              ================================================ */}

          <button
            type="button"
            onClick={handleCloseVideo}
            aria-label="Close video"
            title="Close"
            className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-xl font-bold text-white backdrop-blur-sm transition hover:bg-red-600"
          >
            ×
          </button>

        </div>


        {/* =================================================
            TITLE
            ================================================= */}

        <div className="mt-5">

          <h1 className="text-xl font-bold leading-7 sm:text-2xl">
            {video.title}
          </h1>


          {/* =================================================
              VIEWS + DATE + LIKE/DISLIKE
              ================================================= */}

          <div className="mt-4 flex flex-col gap-4 border-b border-zinc-800 pb-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-400">

              <span>
                {views.toLocaleString()} views
              </span>

              <span>
                •
              </span>

              <span>
                {video.createdAt
                  ? new Date(
                      video.createdAt
                    ).toLocaleDateString()
                  : ''}
              </span>

            </div>


            {/* LIKE / DISLIKE */}

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                onClick={handleLike}
                disabled={
                  isLikeLoading ||
                  isDislikeLoading
                }
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  liked
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                }`}
              >

                <span>
                  ♥
                </span>

                {likes.toLocaleString()}

              </button>


              <button
                type="button"
                onClick={handleDislike}
                disabled={
                  isLikeLoading ||
                  isDislikeLoading
                }
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  disliked
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                }`}
              >

                <span>
                  👎
                </span>

                {dislikes.toLocaleString()}

              </button>

            </div>

          </div>


          {/* =================================================
              CHANNEL + SUBSCRIBE
              ================================================= */}

          <div className="flex flex-col gap-4 border-b border-zinc-800 py-5 sm:flex-row sm:items-center sm:justify-between">


            {/* CHANNEL */}

            <div className="flex items-center gap-3">

              <ProfileAvatar
                src={
                  video.owner?.logoUrl
                }
                name={
                  video.owner?.channelName ||
                  'Creator'
                }
                className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-red-600 object-cover text-lg font-bold text-white"
              />

              <div>

                <p className="font-bold">
                  {video.owner?.channelName ||
                    'Creator'}
                </p>

                <p className="text-xs text-zinc-500">
                  {Number(
                    video.owner?.subscribers ||
                      0
                  ).toLocaleString()}{' '}
                  subscribers
                </p>

              </div>

            </div>


            {/* =================================================
                SUBSCRIBE / UNSUBSCRIBE
                ================================================= */}

            {!isOwnChannel && user && (

              <button
                type="button"
                onClick={
                  handleSubscribe
                }
                disabled={
                  isSubscribeLoading
                }
                className={`rounded-full px-6 py-2.5 text-sm font-bold transition ${
                  isSubscribed
                    ? 'border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800'
                    : 'bg-red-600 text-white hover:bg-red-500'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >

                {isSubscribeLoading
                  ? 'Please wait...'
                  : isSubscribed
                    ? 'Unsubscribe'
                    : 'Subscribe'}

              </button>

            )}


            {/* LOGIN USER */}

            {!isOwnChannel && !user && (

              <Link
                to="/login"
                className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-500"
              >
                Subscribe
              </Link>

            )}

          </div>


          {/* =================================================
              DESCRIPTION
              ================================================= */}

          <div className="border-b border-zinc-800 py-5">

            <div className="rounded-2xl bg-zinc-900/70 p-4">

              {/* CATEGORY */}

              <div className="flex flex-wrap gap-2 text-xs text-zinc-400">

                {video.category && (

                  <span className="rounded-full bg-zinc-800 px-3 py-1">
                    {video.category}
                  </span>

                )}


                {/* TAGS */}

                {(video.tags || [])
                  .map(
                    (tag) => (

                      <span
                        key={tag}
                        className="rounded-full bg-zinc-800 px-3 py-1"
                      >
                        #{tag}
                      </span>

                    )
                  )}

              </div>


              {/* DESCRIPTION */}

              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-zinc-300">
                {video.description}
              </p>

            </div>

          </div>


          {/* =================================================
              COMMENTS
              ================================================= */}

          <div className="py-6">

            <CommentSection
              videoId={videoId}
            />

          </div>

        </div>

      </div>

    </section>
  );
};

export default VideoPlayer;