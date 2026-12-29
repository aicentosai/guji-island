import { useState, useRef, useLayoutEffect } from "react";
import { ShieldCheck, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { configure, disconnect, useConnection } from "../bridge/browserAI";
import { silence } from "../bridge/reader";
import type { Game } from "../engine/game";

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    silence();
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="island-sheet"
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            close();
        }
      }}
    >
      <div className="sheet-heading">
        <h2>{title}</h2>
        <button type="button" onClick={close} aria-label="关闭" autoFocus>
          <X size={20} />
        </button>
      </div>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}
export function AISettings({ g, home = false }: { g: Game; home?: boolean }) {
  const [open, set] = useState(false);
  const [error, warn] = useState("");
  const current = useConnection();
  const close = () => {
    set(false);
    warn("");
  };
  const busy = !!g.active || g.queue.length > 0 || g.recording;
  return (
    <>
      <button
        type="button"
        className={(home ? "home-config" : "tool ai-config") + (current ? " connected" : "")}
        title={current ? "AI 已启用 · 查看配置" : "AI 配置"}
        aria-label="AI 配置"
        disabled={g.recording}
        onClick={() => set(true)}
      >
        {home ? <SlidersHorizontal size={18} /> : <Sparkles size={19} />}
        {home && (current ? "AI 已启用" : "AI 配置")}
      </button>
      {open && (
        <Sheet title="AI 配置" close={close}>
          {current ? (
            <>
              <strong className="connection-state">
                <ShieldCheck size={18} />
                已启用 · 仅当前页面
              </strong>
              <p>
                模型　{current.model}
                <br />
                接口　{current.endpoint}
              </p>
              <p>内置指令优先在本地执行。其他英语指令会发给上面的服务。更换接口前请先关闭并清除配置。</p>
              <button
                className="sheet-action clear-ai"
                disabled={busy}
                onClick={() => {
                  disconnect();
                  g.cancelReply();
                  close();
                }}
              >
                关闭 AI 并清除配置
              </button>
            </>
          ) : (
            <>
              <p>
                不配置也能玩。接入兼容 OpenAI Chat Completions 的服务后，可以用英语创造新物种、制定法则。
              </p>
              <form
                method="post"
                autoComplete="off"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (busy) return;
                  const data = new FormData(e.currentTarget);
                  try {
                    configure(
                      String(data.get("endpoint")),
                      String(data.get("model")),
                      String(data.get("key")),
                    );
                    e.currentTarget.reset();
                    close();
                  } catch (err) {
                    warn(err instanceof Error ? err.message : "请检查配置。");
                  }
                }}
              >
                <label>
                  接口地址
                  <input
                    type="url"
                    required
                    name="endpoint"
                    maxLength={512}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="https://api.example.com/v1"
                  />
                </label>
                <label>
                  模型 ID
                  <input
                    required
                    name="model"
                    maxLength={160}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="填写服务商的模型名称"
                  />
                </label>
                <label>
                  API 密钥
                  <input
                    type="password"
                    name="key"
                    autoComplete="off"
                    maxLength={4096}
                    placeholder="无需鉴权的服务可留空"
                  />
                </label>
                <p>
                  填写以 /v1 或 /chat/completions 结尾的 HTTPS
                  地址。服务须允许本站跨域访问（CORS）。请使用限额临时密钥，勿在共享设备输入。配置仅存于页面内存，刷新后清除。
                </p>
                <label className="ai-consent">
                  <input type="checkbox" required />
                  我同意将未匹配的英语指令、所回复的对话、当前岛上的物体、相关造型代码和法则发送给所填服务。服务商可能留存数据并计费。
                </label>
                {error && (
                  <p className="sheet-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="sheet-action" disabled={busy}>
                  启用 AI
                </button>
              </form>
            </>
          )}
          {busy && <p role="status">请等当前任务结束再修改配置。</p>}
        </Sheet>
      )}
    </>
  );
}
