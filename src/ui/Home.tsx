import { ArrowRight, CloudRain, ExternalLink, LockKeyhole, Play, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Game } from "../engine/game";
import island from "./island.webp";
import { AISettings } from "./AISettings";

export function Home({ g }: { g: Game }) {
  const [problem, report] = useState("");
  function enter() {
    try {
      if (!window.isSecureContext || !window.indexedDB) throw Error();
    } catch {
      report("请用支持本地存储的浏览器通过 HTTPS 打开，并允许此站点保存数据。");
      return;
    }
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) {
      report("小岛需要 WebGL 2。请打开浏览器硬件加速，或换用新版浏览器。");
      return;
    }
    context.getExtension("WEBGL_lose_context")?.loseContext();
    location.hash = "play";
  }
  return (
    <div className="island-home">
      <div className="home-bar">
        <div className="home-logo">
          <span className="crest">
            <img alt="" src="/icon.png" />
          </span>
          咕叽岛<span>轻量版</span>
        </div>
        <AISettings g={g} home />
      </div>
      <section className="home-hero">
        <div className="home-message">
          <div className="home-tag">
            <Sparkles size={18} fill="#ffdb72" />
            造物计划
          </div>
          <h1>
            用英语，
            <br />
            创造你的世界
          </h1>
        </div>
        <div className="home-scene">
          <img
            src={island}
            width="1200"
            height="900"
            alt="咕叽和两只绒团在橡果屋前，四周环绕果树、花丛和海浪"
          />
          <div className="home-quote">
            <CloudRain size={23} color="#218a9d" fill="#abebfb" />
            Make it rain!
          </div>
        </div>
        <div className="home-intro">
          <p>说一句英语，让小岛下雨，或请一只星空鲸游过树梢。和咕叽一起，看看明早岛上会发生什么。</p>
          <button className="enter-island" onClick={enter}>
            <Play size={21} fill="currentColor" />
            进入小岛
            <ArrowRight size={20} />
          </button>
          {problem ? (
            <p className="home-error" role="alert">
              {problem}
            </p>
          ) : (
            <small>无需登录，未配置 AI 也能玩</small>
          )}
        </div>
      </section>
      <div className="home-foot">
        <span>
          <LockKeyhole size={15} />
          存档保存在此浏览器，请定期导出
        </span>
        <a href="https://github.com/mu-2025/guji-island" target="_blank" rel="noopener noreferrer">
          开源完整版
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
