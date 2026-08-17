import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import { toast } from 'react-toastify';

import api from '../services/api';
import ProfileAvatar from './ProfileAvatar';
import { useAuth } from '../context/AuthContext';

const CommentSection = ({
  videoId = '',
}) => {
  const { user } = useAuth();

  const [comments, setComments] =
    useState([]);

  const [text, setText] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const [posting, setPosting] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);

  const [editingText, setEditingText] =
    useState('');

  const [updatingId, setUpdatingId] =
    useState(null);

  const [deletingId, setDeletingId] =
    useState(null);


  // ========================================
  // Load Comments
  // ========================================

  const load = useCallback(
    async () => {
      if (!videoId) {
        return;
      }

      try {
        setLoading(true);

        const { data } =
          await api.get(
            `/comment/${videoId}`
          );

        setComments(
          data.comments || []
        );

      } catch (error) {
        console.error(
          'Could not load comments:',
          error
        );

        toast.error(
          'Could not load comments.'
        );

      } finally {
        setLoading(false);
      }
    },
    [videoId]
  );


  // ========================================
  // Initial Load
  // ========================================

  useEffect(() => {
    load();
  }, [load]);


  // ========================================
  // Add Comment
  // ========================================

  const submit = async (e) => {
    e.preventDefault();

    const commentText =
      text.trim();

    if (!commentText || posting) {
      return;
    }

    try {
      setPosting(true);

      await api.post(
        `/comment/new-comment/${videoId}`,
        {
          commentText,
        }
      );

      setText('');

      await load();

      toast.success(
        'Comment added'
      );

    } catch (error) {
      console.error(
        'Comment error:',
        error
      );

      toast.error(
        error.response?.data?.message ||
          'Could not post comment.'
      );

    } finally {
      setPosting(false);
    }
  };


  // ========================================
  // Start Editing
  // ========================================

  const startEdit = (comment) => {
    setEditingId(
      comment._id
    );

    setEditingText(
      comment.commentText || ''
    );
  };


  // ========================================
  // Cancel Editing
  // ========================================

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };


  // ========================================
  // Update Comment
  // ========================================

  const updateComment = async (
    commentId
  ) => {
    const value =
      editingText.trim();

    if (!value || updatingId) {
      return;
    }

    try {
      setUpdatingId(commentId);

      const { data } =
        await api.put(
          `/comment/${commentId}`,
          {
            commentText: value,
          }
        );

      setComments((current) =>
        current.map((comment) =>
          comment._id === commentId
            ? {
                ...comment,
                commentText:
                  data.comment
                    ?.commentText ||
                  value,
              }
            : comment
        )
      );

      cancelEdit();

      toast.success(
        'Comment updated'
      );

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Could not update comment.'
      );

    } finally {
      setUpdatingId(null);
    }
  };


  // ========================================
  // Delete Comment
  // ========================================

  const deleteComment = async (
    commentId
  ) => {
    const confirmed =
      window.confirm(
        'Delete this comment?'
      );

    if (!confirmed || deletingId) {
      return;
    }

    try {
      setDeletingId(commentId);

      await api.delete(
        `/comment/${commentId}`
      );

      setComments((current) =>
        current.filter(
          (comment) =>
            comment._id !== commentId
        )
      );

      toast.success(
        'Comment deleted'
      );

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Could not delete comment.'
      );

    } finally {
      setDeletingId(null);
    }
  };


  // ========================================
  // Check Comment Owner
  // ========================================

  const isMyComment = (comment) => {
    const currentUserId =
      user?._id ||
      user?.id;

    const commentUserId =
      comment.user_id?._id ||
      comment.user_id;

    if (
      !currentUserId ||
      !commentUserId
    ) {
      return false;
    }

    return (
      String(currentUserId) ===
      String(commentUserId)
    );
  };


  // ========================================
  // Render
  // ========================================

  return (
    <section className="mt-10 border-t border-zinc-800 pt-8">

      {/* ====================================
          Header
          ==================================== */}

      <div className="flex items-center gap-2">

        <h2 className="text-xl font-bold text-white">
          Comments
        </h2>

        <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-300">
          {comments.length}
        </span>

      </div>


      {/* ====================================
          Add Comment
          ==================================== */}

      <form
        onSubmit={submit}
        className="mt-6 flex gap-3"
      >

        <ProfileAvatar
          src={user?.logoUrl}
          name={
            user?.channelName ||
            'You'
          }
          className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-800 object-cover text-sm font-bold text-white"
        />

        <div className="flex min-w-0 flex-1 gap-2">

          <input
            value={text}
            onChange={(e) =>
              setText(
                e.target.value
              )
            }
            placeholder="Add a comment..."
            maxLength={1000}
            className="min-w-0 flex-1 border-b border-zinc-700 bg-transparent px-1 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-white"
          />

          <button
            type="submit"
            disabled={
              !text.trim() ||
              posting
            }
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {posting
              ? 'Posting...'
              : 'Comment'}
          </button>

        </div>

      </form>


      {/* ====================================
          Loading
          ==================================== */}

      {loading ? (
        <div className="mt-8 grid gap-6">

          {[1, 2, 3].map(
            (item) => (
              <div
                key={item}
                className="flex animate-pulse gap-3"
              >

                <div className="h-10 w-10 shrink-0 rounded-full bg-zinc-800" />

                <div className="flex-1 space-y-2">

                  <div className="h-3 w-28 rounded bg-zinc-800" />

                  <div className="h-3 w-3/4 rounded bg-zinc-800" />

                </div>

              </div>
            )
          )}

        </div>
      ) : comments.length ? (

        /* ==================================
           Comments
           ================================== */

        <div className="mt-8 grid gap-7">

          {comments.map(
            (comment) => {
              const name =
                comment.user_id
                  ?.channelName ||
                'User';

              const logoUrl =
                comment.user_id
                  ?.logoUrl ||
                '';

              const mine =
                isMyComment(comment);

              const editing =
                editingId ===
                comment._id;

              return (
                <article
                  key={comment._id}
                  className="flex gap-3"
                >

                  {/* Avatar */}

                  <ProfileAvatar
                    src={logoUrl}
                    name={name}
                    className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-800 object-cover text-sm font-bold text-white"
                  />


                  {/* Content */}

                  <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-2">

                      <p className="text-sm font-semibold text-white">
                        {name}
                      </p>

                      {mine && (
                        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                          You
                        </span>
                      )}

                    </div>


                    {/* Editing */}

                    {editing ? (
                      <div className="mt-2">

                        <textarea
                          value={
                            editingText
                          }
                          onChange={(e) =>
                            setEditingText(
                              e.target.value
                            )
                          }
                          maxLength={1000}
                          rows={3}
                          className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-red-500"
                        />

                        <div className="mt-2 flex gap-2">

                          <button
                            type="button"
                            disabled={
                              updatingId ===
                              comment._id
                            }
                            onClick={() =>
                              updateComment(
                                comment._id
                              )
                            }
                            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200 disabled:opacity-50"
                          >
                            {updatingId ===
                            comment._id
                              ? 'Saving...'
                              : 'Save'}
                          </button>

                          <button
                            type="button"
                            onClick={
                              cancelEdit
                            }
                            className="rounded-full bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700"
                          >
                            Cancel
                          </button>

                        </div>

                      </div>
                    ) : (
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-300">
                        {comment.commentText}
                      </p>
                    )}


                    {/* Actions */}

                    {mine &&
                      !editing && (
                        <div className="mt-2 flex gap-3">

                          <button
                            type="button"
                            onClick={() =>
                              startEdit(
                                comment
                              )
                            }
                            className="text-xs font-semibold text-zinc-500 transition hover:text-white"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={
                              deletingId ===
                              comment._id
                            }
                            onClick={() =>
                              deleteComment(
                                comment._id
                              )
                            }
                            className="text-xs font-semibold text-zinc-500 transition hover:text-red-400 disabled:opacity-50"
                          >
                            {deletingId ===
                            comment._id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>

                        </div>
                      )}

                  </div>

                </article>
              );
            }
          )}

        </div>

      ) : (

        /* ==================================
           Empty State
           ================================== */

        <div className="mt-8 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-5 py-10 text-center">

          <p className="font-medium text-zinc-300">
            No comments yet
          </p>

          <p className="mt-1 text-sm text-zinc-500">
            Be the first to start the
            conversation.
          </p>

        </div>
      )}

    </section>
  );
};

export default CommentSection;