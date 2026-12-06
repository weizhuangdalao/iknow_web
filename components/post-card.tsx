import Link from "next/link";

import { IconArrowUpRight } from "@/components/icons";
import { formatDotDate } from "@/lib/format";
import type { PostView } from "@/lib/types";

/**
 * 文章卡片：一块纯白的纸面 + 一层很浅的投影，没有任何边框。
 *
 * 默认只展示"日期 / 阅读时长 / 标题 / 标签"，让一屏能扫完十二篇；
 * 摘要放在悬停（或键盘聚焦）时才浮现的一页浮层里——它是绝对定位，
 * 不参与布局，因此不会把下面的卡片顶走。
 *
 * 触屏没有 hover，摘要改为静态内嵌，信息不会锁在交互后面。
 */
export function PostCard({ post }: { post: PostView }) {
  const leadTags = post.tags.slice(0, 2);
  const extraTagCount = post.tags.length - leadTags.length;

  return (
    <li className="post-card-wrap">
      <article className="post-card">
        <Link href={`/posts/${post.id}`} className="post-card__link">
          <span className="post-card__head">
            <time dateTime={post.date || undefined}>
              {formatDotDate(post.date)}
            </time>
            <span>{post.readingMinutes} min</span>
          </span>

          <h3 className="post-card__title">{post.title}</h3>

          <div className="post-card__meta">
            {post.tags.length > 0 ? (
              <ul className="post-card__tags" aria-label="标签">
                {leadTags.map((tag) => (
                  <li key={tag.id} className="post-card__tag">
                    <span aria-hidden="true">#</span>
                    {tag.title}
                  </li>
                ))}
                {extraTagCount > 0 ? (
                  <li
                    className="post-card__tag"
                    aria-label={`另有 ${extraTagCount} 个标签`}
                  >
                    +{extraTagCount}
                  </li>
                ) : null}
              </ul>
            ) : null}

            <span className="post-card__arrow" aria-hidden="true">
              <IconArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          <div className="post-card__drawer">
            <p className="post-card__excerpt">{post.excerpt}</p>
            <span className="post-card__foot">
              <span>{post.charCount} 字</span>
              <span className="post-card__go">
                阅读全文
                <IconArrowUpRight className="h-3 w-3" />
              </span>
            </span>
          </div>
        </Link>
      </article>
    </li>
  );
}
