import { useSyncExternalStore } from "react";

/**
 * 全站只有横版和竖版两套布局（#887）。判定只写在这里：
 * 横向且宽度不小于 560px 为横版。宽度下限是为了竖着拿手机打字时，
 * 键盘把可视区域压成横向也不会跳到横版。
 */
export const landscapeLayoutQuery = "(orientation: landscape) and (min-width: 560px)";

export type LayoutMode = "landscape" | "portrait";

/**
 * 可用高度（窗口高度减掉上下安全区）不超过这个值时，横版各页再收一档。
 * 不能用 @media (max-height) 判断：安卓 App 横屏时状态栏和手势条一直在，
 * 窗口 360px 高、实际只剩 310px，媒体查询只看得到前者。
 */
export const shortViewportMaxHeight = 345;

/** 高度等于上下安全区之和的隐形元素：安卓 App 注入的变量优先，浏览器里读 env()。 */
function createSafeAreaProbe(doc: Document) {
  const probe = doc.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  // 内联样式不经过构建时的安全区改写，这里直接写成“注入变量优先”。
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;" +
    "height:calc(var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) + " +
    "var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))";
  return probe;
}

/**
 * 在 <html> 上写 data-layout（横版样式都写在这个标记之下）和 data-viewport-short
 * （可用高度很矮），并随窗口和安全区变化更新。
 */
export function installLayoutMode(view: Window = window) {
  const doc = view.document;
  const root = doc.documentElement;
  const media = view.matchMedia(landscapeLayoutQuery);
  const probe = createSafeAreaProbe(doc);
  const mountProbe = () => {
    if (!probe.isConnected && doc.body) doc.body.append(probe);
  };
  const apply = () => {
    const mode: LayoutMode = media.matches ? "landscape" : "portrait";
    root.dataset["layout"] = mode;
    mountProbe();
    const visible = view.innerHeight - probe.getBoundingClientRect().height;
    root.dataset["viewportShort"] = String(visible <= shortViewportMaxHeight);
  };
  apply();
  media.addEventListener("change", apply);
  view.addEventListener("resize", apply);
  view.addEventListener("DOMContentLoaded", apply);
  // 安卓 App 在页面加载后、旋转后改写 <html> 上的安全区变量。
  const observer = new MutationObserver(apply);
  observer.observe(root, { attributes: true, attributeFilter: ["style"] });
  return () => {
    media.removeEventListener("change", apply);
    view.removeEventListener("resize", apply);
    view.removeEventListener("DOMContentLoaded", apply);
    observer.disconnect();
    probe.remove();
  };
}

function subscribeLayoutMode(onChange: () => void) {
  const media = window.matchMedia(landscapeLayoutQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * 组件里读当前是横版还是竖版。只在两种布局要渲染不同内容时用（例如横版下场景图不能收起）；
 * 单纯换位置、换尺寸的写样式，不要用它。
 */
export function useLayoutMode(): LayoutMode {
  return useSyncExternalStore(
    subscribeLayoutMode,
    () => (window.matchMedia(landscapeLayoutQuery).matches ? "landscape" : "portrait"),
    () => "portrait",
  );
}
