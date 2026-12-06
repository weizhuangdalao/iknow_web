/** 后端返回的领域类型（与 FastAPI 的 Pydantic schema 对齐）。 */

export type Tag = {
  id: number;
  title: string;
  sub_title: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  title: string;
  summary: string | null;
  content: string;
  type: number | null;
  is_published: boolean;
  published_at: string | null;
  author_id: number | null;
  /** 后端只返回 tag_id，需要前端自己映射成 Tag */
  tags: number[] | null;
  created_at: string;
  updated_at: string;
};

export type Paged<T> = {
  list: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type Envelope<T> = {
  code: number;
  message: string;
  data: T;
};

/** RFC 9457 problem+json */
export type Problem = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: { loc: string[]; msg: string; type: string }[];
};

/** 列表视图模型：文章 + 解析好的标签 + 派生字段（不含正文，避免列表页搬运大字段） */
export type PostView = {
  id: string;
  title: string;
  summary: string;
  excerpt: string;
  date: string;
  updatedAt: string;
  tags: Tag[];
  readingMinutes: number;
  /** 纯文本字数（用于阅读时长与列表里的"分量"提示） */
  charCount: number;
};

/** 详情视图模型：在列表模型上补上渲染好的正文与目录 */
export type PostDetail = PostView & {
  html: string;
  toc: { id: string; text: string; level: 2 | 3 }[];
};

export type TagView = Tag & {
  count: number;
};
