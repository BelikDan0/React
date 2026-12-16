import { useState } from "react";
import Post from "../components/Post";
import { usePosts } from "../context/postContext";

function Home() {
  const { posts } = usePosts();
  const [query, setQuery] = useState("");

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section>
      <h1>Главная</h1>
      <div className="fead">
        <h2>Лента</h2>

        <input
          type="text"
          placeholder="Поиск по заголовку..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            padding: "8px 12px",
            marginBottom: 16,
            width: "100%",
            maxWidth: 400,
            border: "1px solid #ccc",
            borderRadius: 8,
            fontSize: 16,
          }}
        />

        {posts.length === 0 ? (
          <p>Пока нет публикаций</p>
        ) : filteredPosts.length === 0 ? (
          <p>Ничего не найдено по запросу «{query}»</p>
        ) : (
          filteredPosts.map((post) => (
            <Post
              key={post.id}
              author={post.author}
              title={post.title}
              text={post.text}
              id={post.id}
              avatar={post.avatar}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default Home;