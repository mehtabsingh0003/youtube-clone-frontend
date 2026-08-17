import {
  useEffect,
  useState,
} from 'react';

import {
  Link,
  useNavigate,
} from 'react-router-dom';

import api from '../services/api';

const Signup = () => {
  const [fields, setFields] = useState({
    channelName: '',
    email: '',
    password: '',
    phone: '',
  });

  const [logo, setLogo] =
    useState(null);

  const [preview, setPreview] =
    useState('');

  const [error, setError] =
    useState('');

  const [isLoading, setIsLoading] =
    useState(false);

  const navigate = useNavigate();


  // ========================================
  // Cleanup Preview URL
  // ========================================

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);


  // ========================================
  // Update Field
  // ========================================

  const updateField = (
    key,
    value
  ) => {
    setFields((current) => ({
      ...current,
      [key]: value,
    }));

    if (error) {
      setError('');
    }
  };


  // ========================================
  // Select Logo
  // ========================================

  const selectLogo = (file) => {
    if (!file) {
      setLogo(null);
      setPreview('');
      return;
    }

    // Check image type

    if (!file.type.startsWith('image/')) {
      setError(
        'Please select a valid image file.'
      );

      setLogo(null);
      setPreview('');

      return;
    }


    // Maximum 5 MB

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        'Profile photo must be smaller than 5 MB.'
      );

      setLogo(null);
      setPreview('');

      return;
    }


    // Create preview

    const previewUrl =
      URL.createObjectURL(file);

    setLogo(file);
    setPreview(previewUrl);
    setError('');
  };


  // ========================================
  // Submit Signup
  // ========================================

  const submit = async (e) => {
    e.preventDefault();

    if (isLoading) {
      return;
    }


    // ======================================
    // Clean Values
    // ======================================

    const channelName =
      fields.channelName.trim();

    const email =
      fields.email
        .trim()
        .toLowerCase();

    const phone =
      fields.phone.trim();

    const password =
      fields.password;


    // ======================================
    // Validation
    // ======================================

    if (
      !channelName ||
      !email ||
      !phone ||
      !password
    ) {
      setError(
        'All fields are required.'
      );

      return;
    }

    if (!logo) {
      setError(
        'Please choose a channel photo.'
      );

      return;
    }

    if (password.length < 6) {
      setError(
        'Password must contain at least 6 characters.'
      );

      return;
    }


    // ======================================
    // FormData
    // ======================================

    const form =
      new FormData();

    form.append(
      'channelName',
      channelName
    );

    form.append(
      'email',
      email
    );

    form.append(
      'phone',
      phone
    );

    form.append(
      'password',
      password
    );

    form.append(
      'logo',
      logo
    );


    // ======================================
    // API Request
    // ======================================

    try {
      setIsLoading(true);
      setError('');

      await api.post(
        '/user/signup',
        form
      );


      // ====================================
      // Success
      // ====================================

      navigate('/login', {
        replace: true,
        state: {
          message:
            'Account created successfully. Please sign in.',
          email,
        },
      });

    } catch (err) {

      console.error(
        'Signup error:',
        err
      );

      setError(
        err.response?.data?.message ||
          'Could not create account. Please try again.'
      );

    } finally {
      setIsLoading(false);
    }
  };


  // ========================================
  // UI
  // ========================================

  return (
    <main className="min-h-screen bg-[#0f0f0f] px-4 py-8 text-white">

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">

        <form
          onSubmit={submit}
          className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-[#181818] p-6 shadow-2xl sm:p-8"
        >

          {/* ==================================
              Logo
              ================================== */}

          <Link
            to="/"
            className="mb-8 flex items-center justify-center gap-2 text-2xl font-black"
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


          {/* ==================================
              Heading
              ================================== */}

          <div className="text-center">

            <h1 className="text-3xl font-bold">
              Create your channel
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Set up your profile and start uploading.
            </p>

          </div>


          {/* ==================================
              Error
              ================================== */}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
            >
              {error}
            </div>
          )}


          <div className="mt-7 grid gap-5">


            {/* ==================================
                Profile Photo
                ================================== */}

            <div className="flex justify-center">

              <label className="group cursor-pointer">

                <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-dashed border-zinc-700 bg-zinc-900 transition group-hover:border-red-500">

                  {preview ? (
                    <img
                      src={preview}
                      alt="Channel preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-zinc-500">

                      <div className="text-3xl">
                        +
                      </div>

                      <div className="text-[10px] font-semibold uppercase tracking-wider">
                        Photo
                      </div>

                    </div>
                  )}

                </div>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) =>
                    selectLogo(
                      e.target.files?.[0] ||
                        null
                    )
                  }
                  className="sr-only"
                />

              </label>

            </div>


            <p className="-mt-2 text-center text-xs text-zinc-500">
              JPG, PNG, WEBP or GIF · Max 5 MB
            </p>


            {/* ==================================
                Channel Name
                ================================== */}

            <label className="block">

              <span className="mb-2 block text-sm font-medium text-zinc-300">
                Channel name
              </span>

              <input
                required
                type="text"
                value={fields.channelName}
                maxLength={50}
                autoComplete="organization"
                onChange={(e) =>
                  updateField(
                    'channelName',
                    e.target.value
                  )
                }
                placeholder="Enter channel name"
                className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              />

            </label>


            {/* ==================================
                Email
                ================================== */}

            <label className="block">

              <span className="mb-2 block text-sm font-medium text-zinc-300">
                Email
              </span>

              <input
                required
                type="email"
                value={fields.email}
                autoComplete="email"
                onChange={(e) =>
                  updateField(
                    'email',
                    e.target.value
                  )
                }
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              />

            </label>


            {/* ==================================
                Password
                ================================== */}

            <label className="block">

              <span className="mb-2 block text-sm font-medium text-zinc-300">
                Password
              </span>

              <input
                required
                type="password"
                value={fields.password}
                minLength={6}
                autoComplete="new-password"
                onChange={(e) =>
                  updateField(
                    'password',
                    e.target.value
                  )
                }
                placeholder="Create a password"
                className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              />

              <p className="mt-2 text-xs text-zinc-500">
                Minimum 6 characters.
              </p>

            </label>


            {/* ==================================
                Phone
                ================================== */}

            <label className="block">

              <span className="mb-2 block text-sm font-medium text-zinc-300">
                Phone
              </span>

              <input
                required
                type="tel"
                value={fields.phone}
                autoComplete="tel"
                onChange={(e) =>
                  updateField(
                    'phone',
                    e.target.value
                  )
                }
                placeholder="Enter phone number"
                className="w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              />

            </label>


            {/* ==================================
                Submit
                ================================== */}

            <button
              type="submit"
              disabled={isLoading}
              className="rounded-2xl bg-red-600 py-3.5 font-bold text-white transition hover:bg-red-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? 'Creating account...'
                : 'Create account'}
            </button>

          </div>


          {/* ==================================
              Login Link
              ================================== */}

          <p className="mt-7 text-center text-sm text-zinc-400">

            Already have an account?{' '}

            <Link
              className="font-semibold text-red-400 transition hover:text-red-300"
              to="/login"
            >
              Sign in
            </Link>

          </p>

        </form>

      </div>

    </main>
  );
};

export default Signup;