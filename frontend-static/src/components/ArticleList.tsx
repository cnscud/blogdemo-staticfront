import { Link } from 'react-router-dom';
import type { PublicPostListItem } from '../lib/api/posts';

interface ArticleListProps {
  posts: PublicPostListItem[];
}

export function ArticleList({ posts }: ArticleListProps) {
  if (!posts.length) {
    return (
      <div className="article-empty-state">
        <h2>没有符合条件的文章</h2>
        <p>请切换分类或年份后再试。</p>
      </div>
    );
  }

  return (
    <div className="article-list">
      {posts.map((post) => (
        <article key={post.id} className="article-item">
          <Link to={`/posts/${post.slug}`} className="article-link">
            <h2 className="article-title">{post.title}</h2>
          </Link>
          <p className="article-summary">{post.summary}</p>
          <div className="article-meta">
            <span>{new Date(post.publishedAt).toLocaleDateString('zh-CN')}</span>
            {post.category ? <span>分类：{post.category}</span> : null}
          </div>
          {post.tags.length ? (
            <div className="tag-row">
              {post.tags.map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
