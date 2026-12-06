/** 站点级常量。改版时只需要动这里。 */
export const SITE = {
  name: "IKNOW",
  tagline: "代码笔记",
  description:
    "一个以代码为主的工程笔记库：框架拆解、踩坑记录、可复用的模式与结论。",
  /** 年度维护点：缓存组件里不能读 new Date()，版权年份放常量 */
  year: 2026,
} as const;
