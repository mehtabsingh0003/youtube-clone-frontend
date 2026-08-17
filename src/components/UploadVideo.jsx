import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useNavigate,
} from 'react-router-dom';

import {
  toast,
} from 'react-toastify';

import api from '../services/api';

const UploadVideo = () => {
  const navigate = useNavigate();

  const [fields, setFields] = useState({
    title: '',
    description: '',
    category: '',
    tags: '',
  });

  const [video, setVideo] =
    useState(null);

  const [thumbnail, setThumbnail] =
    useState(null);

  const [thumbnailPreview, setThumbnailPreview] =
    useState('');

  const [isLoading, setIsLoading] =
    useState(false);


  // ========================================
  // Cleanup Preview
  // ========================================

  useEffect(() => {
    return () => {
      if (thumbnailPreview) {
        URL.revokeObjectURL(
          thumbnailPreview
        );
      }
    };
  }, [thumbnailPreview]);


  // ========================================
  // Handle Text Inputs
  // ========================================

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFields((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // ========================================
  // Select Video
  // ========================================

  const handleVideoChange = (e) => {
    const file =
      e.target.files?.[0] || null;

    if (!file) {
      setVideo(null);
      return;
    }

    if (!file.type.startsWith('video/')) {
      toast.error(
        'Please select a valid video file.'
      );

      e.target.value = '';
      setVideo(null);

      return;
    }

    setVideo(file);
  };


  // ========================================
  // Select Thumbnail
  // ========================================

  const handleThumbnailChange = (e) => {
    const file =
      e.target.files?.[0] || null;

    if (thumbnailPreview) {
      URL.revokeObjectURL(
        thumbnailPreview
      );
    }

    if (!file) {
      setThumbnail(null);
      setThumbnailPreview('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error(
        'Please select a valid image file.'
      );

      e.target.value = '';
      setThumbnail(null);
      setThumbnailPreview('');

      return;
    }

    const preview =
      URL.createObjectURL(file);

    setThumbnail(file);
    setThumbnailPreview(preview);
  };


  // ========================================
  // Submit
  // ========================================

  const submit = useCallback(
    async (e) => {
      e.preventDefault();

      if (isLoading) {
        return;
      }


      // ====================================
      // Validation
      // ====================================

      const title =
        fields.title.trim();

      const description =
        fields.description.trim();

      const category =
        fields.category.trim();

      const tags =
        fields.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean);


      if (!title) {
        toast.error(
          'Title is required.'
        );
        return;
      }

      if (!description) {
        toast.error(
          'Description is required.'
        );
        return;
      }

      if (!category) {
        toast.error(
          'Please select a category.'
        );
        return;
      }

      if (!video) {
        toast.error(
          'Please select a video.'
        );
        return;
      }

      if (!thumbnail) {
        toast.error(
          'Please select a thumbnail.'
        );
        return;
      }


      // ====================================
      // FormData
      // ====================================

      const form =
        new FormData();

      form.append(
        'title',
        title
      );

      form.append(
        'description',
        description
      );

      form.append(
        'category',
        category
      );


      /*
       * Send tags as JSON.
       *
       * Your backend can convert this
       * back into an array.
       */

      form.append(
        'tags',
        JSON.stringify(tags)
      );


      form.append(
        'video',
        video
      );

      form.append(
        'thumbnail',
        thumbnail
      );


      // ====================================
      // Upload
      // ====================================

      try {
        setIsLoading(true);

        await api.post(
          '/video/upload',
          form
        );


        // ==================================
        // Success
        // ==================================

        toast.success(
          'Video uploaded successfully!'
        );

        navigate(
          '/my-videos',
          {
            replace: true,
          }
        );

      } catch (error) {

        console.error(
          'Upload error:',
          error
        );

        toast.error(
          error.response?.data?.message ||
            'Video upload failed.'
        );

      } finally {
        setIsLoading(false);
      }
    },
    [
      fields,
      isLoading,
      navigate,
      thumbnail,
      video,
    ]
  );


  // ========================================
  // UI
  // ========================================

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

      {/* ====================================
          Header
          ==================================== */}

      <div>

        <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
          Creator Studio
        </p>

        <h1 className="mt-2 text-3xl font-black sm:text-4xl">
          Upload a video
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Add a title, description, category,
          tags and thumbnail to publish your
          next video.
        </p>

      </div>


      {/* ====================================
          Form
          ==================================== */}

      <form
        onSubmit={submit}
        className="mt-8 rounded-3xl border border-zinc-800 bg-[#181818] p-5 shadow-xl sm:p-7"
      >

        <div className="grid gap-6">


          {/* ==================================
              Title
              ================================== */}

          <label>

            <span className="mb-2 block text-sm font-semibold text-zinc-300">
              Title
            </span>

            <input
              required
              type="text"
              name="title"
              value={fields.title}
              onChange={handleChange}
              placeholder="Give your video a clear title"
              className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            />

          </label>


          {/* ==================================
              Description
              ================================== */}

          <label>

            <span className="mb-2 block text-sm font-semibold text-zinc-300">
              Description
            </span>

            <textarea
              required
              name="description"
              rows={6}
              value={fields.description}
              onChange={handleChange}
              placeholder="Tell viewers what this video is about..."
              className="w-full resize-y rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            />

          </label>


          {/* ==================================
              Category
              ================================== */}

          <label>

            <span className="mb-2 block text-sm font-semibold text-zinc-300">
              Category
            </span>

            <select
              required
              name="category"
              value={fields.category}
              onChange={handleChange}
              className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none focus:border-red-500"
            >

              <option value="">
                Select category
              </option>

              <option value="Music">
                Music
              </option>

              <option value="Gaming">
                Gaming
              </option>

              <option value="Education">
                Education
              </option>

              <option value="Entertainment">
                Entertainment
              </option>

              <option value="Technology">
                Technology
              </option>

            </select>

          </label>


          {/* ==================================
              Tags
              ================================== */}

          <label>

            <span className="mb-2 block text-sm font-semibold text-zinc-300">
              Tags
            </span>

            <input
              type="text"
              name="tags"
              value={fields.tags}
              onChange={handleChange}
              placeholder="react, javascript, mern, tutorial"
              className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            />

            <p className="mt-2 text-xs text-zinc-500">
              Separate tags using commas.
            </p>

          </label>


          {/* ==================================
              Files
              ================================== */}

          <div className="grid gap-5 md:grid-cols-2">


            {/* =================================
                Video
                ================================= */}

            <label className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/60 p-5 transition hover:border-zinc-500">

              <span className="block text-sm font-semibold text-zinc-300">
                Video file
              </span>

              <span className="mt-1 block text-xs text-zinc-500">
                MP4, WebM and other supported
                video formats
              </span>

              <input
                required
                type="file"
                accept="video/*"
                onChange={
                  handleVideoChange
                }
                className="mt-4 block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-zinc-600"
              />


              {video && (
                <div className="mt-3 rounded-xl bg-green-500/10 p-3">

                  <p className="truncate text-xs text-green-400">
                    ✓ {video.name}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {(
                      video.size /
                      1024 /
                      1024
                    ).toFixed(2)}{' '}
                    MB
                  </p>

                </div>
              )}

            </label>


            {/* =================================
                Thumbnail
                ================================= */}

            <label className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/60 p-5 transition hover:border-zinc-500">

              <span className="block text-sm font-semibold text-zinc-300">
                Thumbnail
              </span>

              <span className="mt-1 block text-xs text-zinc-500">
                A clear 16:9 image works best
              </span>


              {/* Preview */}

              {thumbnailPreview && (
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  className="mt-4 aspect-video w-full rounded-xl object-cover"
                />
              )}


              <input
                required
                type="file"
                accept="image/*"
                onChange={
                  handleThumbnailChange
                }
                className="mt-4 block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-zinc-600"
              />


              {thumbnail && (
                <div className="mt-3 rounded-xl bg-green-500/10 p-3">

                  <p className="truncate text-xs text-green-400">
                    ✓ {thumbnail.name}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {(
                      thumbnail.size /
                      1024 /
                      1024
                    ).toFixed(2)}{' '}
                    MB
                  </p>

                </div>
              )}

            </label>

          </div>


          {/* ==================================
              Buttons
              ================================== */}

          <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-6 sm:flex-row sm:justify-end">

            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                navigate(
                  '/dashboard'
                )
              }
              className="rounded-2xl border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>


            <button
              type="submit"
              disabled={isLoading}
              className="rounded-2xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? 'Uploading...'
                : 'Publish video'}
            </button>

          </div>

        </div>

      </form>

    </section>
  );
};

export default UploadVideo;