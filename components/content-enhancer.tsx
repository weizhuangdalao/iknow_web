"use client";

import { useEffect } from "react";

/**
 * 正文增强（纯 DOM 增强，不改 React 树）：
 * - 给每个 <pre> 挂一个复制按钮
 * - 表格在窄屏可横向滚动
 * - 外链加 target/rel
 */
export function ContentEnhancer({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;

    const cleanups: Array<() => void> = [];

    root.querySelectorAll("pre").forEach((pre) => {
      if (pre.querySelector(".code-copy")) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.textContent = "COPY";
      button.setAttribute("aria-label", "复制代码");

      let timer = 0;
      const onClick = async () => {
        const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(code);
          button.textContent = "COPIED";
          button.style.color = "var(--color-glow)";
        } catch {
          button.textContent = "FAILED";
          button.style.color = "var(--color-faint)";
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          button.textContent = "COPY";
          button.style.color = "";
        }, 1600);
      };

      button.addEventListener("click", onClick);
      pre.appendChild(button);
      cleanups.push(() => {
        window.clearTimeout(timer);
        button.removeEventListener("click", onClick);
        button.remove();
      });
    });

    root.querySelectorAll("table").forEach((table) => {
      if (table.parentElement?.dataset.scroll === "true") return;
      const wrapper = document.createElement("div");
      wrapper.dataset.scroll = "true";
      wrapper.style.overflowX = "auto";
      wrapper.style.marginBlock = "1.2em";
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
      cleanups.push(() => {
        wrapper.parentNode?.insertBefore(table, wrapper);
        wrapper.remove();
      });
    });

    root.querySelectorAll('a[href^="http"]').forEach((link) => {
      const anchor = link as HTMLAnchorElement;
      if (anchor.hostname === window.location.hostname) return;
      anchor.target = "_blank";
      anchor.rel = "noreferrer noopener";
      cleanups.push(() => {
        anchor.removeAttribute("target");
        anchor.removeAttribute("rel");
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [targetId]);

  return null;
}
