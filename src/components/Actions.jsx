function Actions({
  likes,
  liked,
  reposts,
  reposted,
  commentsCount,
  onLike,
  onRepost,
  onToggleComments,
}) {
  return (
    <div className="post-actions">
      <button
        type="button"
        className={`post-action-btn ${liked ? "is-active" : ""}`}
        onClick={onLike}
        disabled={liked}
        title={liked ? "Лайк уже поставлен" : "Поставить лайк"}
      >
        {liked ? "❤️" : "🤍"} {likes}
      </button>

      <button
        type="button"
        className={`post-action-btn ${reposted ? "is-active" : ""}`}
        onClick={onRepost}
        disabled={reposted}
        title={reposted ? "Репост уже сделан" : "Сделать репост"}
      >
        {reposted ? "🔁" : "↪️"} {reposts}
      </button>

      <button
        type="button"
        className="post-action-btn"
        onClick={onToggleComments}
      >
        💬 {commentsCount}
      </button>
    </div>
  );
}

export default Actions;