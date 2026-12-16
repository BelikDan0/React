import { useState } from "react";
import Actions from "./Actions";
import { useProfile } from "../context/profileContext";
import { usePosts } from "../context/postContext";

function Post({ title, text, onDelete, id }) {
  const { name, avatar } = useProfile();
  const { posts, setPosts } = usePosts();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const post = posts.find((p) => p.id === id);

  const likes = post?.likes || 0;
  const liked = post?.liked || false;
  const reposts = post?.reposts || 0;
  const reposted = post?.reposted || false;
  const comments = post?.comments || [];

  const updatePost = (updater) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
  };

  // ❤️ один раз
  const handleLike = () => {
    updatePost((p) =>
      p.liked ? p : { ...p, liked: true, likes: (p.likes || 0) + 1 }
    );
  };

  // 🔁 один раз
  const handleRepost = () => {
    updatePost((p) =>
      p.reposted ? p : { ...p, reposted: true, reposts: (p.reposts || 0) + 1 }
    );
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    updatePost((p) => ({
      ...p,
      comments: [
        ...(p.comments || []),
        {
          id: Date.now(),
          author: name,
          text: trimmed,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    setCommentText("");
  };

  const handleDeleteComment = (commentId) => {
    updatePost((p) => ({
      ...p,
      comments: (p.comments || []).filter((c) => c.id !== commentId),
    }));
  };

  return (
    <article className="post">
      <div className="div-avatar">
        <div className="avatar">
          <img
            className="bird-avatar"
            src={avatar || "/images/images.jfif"}
            alt="Аватар"
          />
        </div>
        <p className="post-author">{name}</p>
      </div>

      <h2>{title}</h2>
      <p className="post-text">{text}</p>

      <Actions
        likes={likes}
        liked={liked}
        reposts={reposts}
        reposted={reposted}
        commentsCount={comments.length}
        onLike={handleLike}
        onRepost={handleRepost}
        onToggleComments={() => setShowComments((s) => !s)}
      />

      {showComments && (
        <div className="comments-section">
          <form className="comment-form" onSubmit={handleAddComment}>
            <textarea
              placeholder="Написать комментарий..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={2}
            />
            <button type="submit">Отправить</button>
          </form>

          {comments.length > 0 ? (
            <ul className="comments-list">
              {comments.map((c) => (
                <li key={c.id} className="comment-item">
                  <div className="comment-header">
                    <b>{c.author}</b>
                    <span className="comment-date">
                      {new Date(c.createdAt).toLocaleString("ru-RU")}
                    </span>
                    <button
                      className="comment-delete"
                      onClick={() => handleDeleteComment(c.id)}
                      title="Удалить комментарий"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="comment-text">{c.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-comments">Комментариев пока нет</p>
          )}
        </div>
      )}

      {onDelete && (
        <button className="delete-button" onClick={() => onDelete(id)}>
          Удалить
        </button>
      )}
    </article>
  );
}

export default Post;