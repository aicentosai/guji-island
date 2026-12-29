import { ArrowLeft, CloudUpload, LockKeyhole } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import type { Game } from "../engine/game";
import "./world-map.css";

// Illustrative coastlines only. This preview never enumerates saves or fetches other players.
function Chart() {
  return (
    <svg className="sea-chart" viewBox="0 0 480 340" aria-hidden="true">
      <defs>
        <linearGradient id="meadow" x2="0" y2="1">
          <stop stopColor="#e4f689" />
          <stop offset="1" stopColor="#7bd173" />
        </linearGradient>
        <g id="palm">
          <path
            d="M0 0 Q-10 -20 1 -43"
            fill="none"
            stroke="#ad7140"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M1 -40 Q-24 -61 -31 -30 Q-15 -40 1 -40 Q-22 -38 -16 -16 Q-7 -32 1 -40 Q15 -36 19 -18 Q30 -39 1 -40 Q22 -50 34 -32 Q22 -66 1 -40 Q14 -63 -8 -65Z"
            fill="#269666"
          />
          <path d="M0 -41 Q-20 -67 -29 -43 Q-13 -50 0 -41 Q12 -66 29 -54 Q12 -53 0 -41" fill="#86cc4b" />
        </g>
        <g id="shore">
          <ellipse rx="114" ry="50" fill="#bcf6e5" opacity=".7" />
          <ellipse
            rx="106"
            ry="44"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeDasharray="23 8 7 8"
          />
          <ellipse rx="94" ry="38" fill="#dfa858" />
          <ellipse cy="-5" rx="94" ry="38" fill="#ffdc87" />
          <ellipse cy="-12" rx="84" ry="33" fill="url(#meadow)" />
          <use href="#palm" transform="translate(-53 -12) scale(.85)" />
          <use href="#palm" transform="translate(55 -16) scale(-.64 .64)" />
        </g>
        <g id="gull" fill="none" stroke="#266c79" strokeWidth="3" strokeLinecap="round">
          <path d="M-10 0Q-3 -1 0 5Q3 -1 10 0" />
        </g>
      </defs>
      <path
        d="M55 91 C-8 218 175 310 242 211 C316 102 389 230 423 85"
        stroke="white"
        opacity=".95"
        fill="none"
        strokeWidth="4"
        strokeDasharray="3 11"
        strokeLinecap="round"
      />
      <g opacity=".64">
        <use href="#shore" transform="translate(62 83) scale(.51)" />
        <use href="#shore" transform="translate(418 81) scale(.42)" />
      </g>
      <use href="#shore" transform="translate(236 211) scale(1.15)" />
      <g transform="translate(235 180)">
        <rect x="-31" y="-28" width="62" height="52" rx="12" fill="#fff1bc" />
        <path d="M-41 -18Q-34 -49 -3 -59Q34 -49 41 -18Q38 -8 27 -14H-27Q-37 -9 -41 -18" fill="#cb5e3c" />
        <path d="M-41 -21Q-25 -55 -2 -62Q28 -51 41 -21Q0 -13 -41 -21" fill="#ff8752" />
        <path d="M-12 24V6a12 12 0 0 1 24 0v18" fill="#1a7166" />
        <circle cx="5" cy="12" r="2.5" fill="#ffcc4b" />
        <path d="M-2 -58V-85" stroke="#88572d" strokeWidth="4" />
        <path d="M0 -87L28 -79L0 -70" fill="#ff6f48" />
      </g>
      <use href="#gull" x="162" y="96" />
      <use href="#gull" x="182" y="80" />
      <use href="#gull" x="338" y="113" />
      <g transform="translate(401 258)">
        <ellipse cy="10" rx="33" ry="6" fill="#2fabb3" />
        <path d="M-23 -2H24L13 10H-14Z" fill="#c2633c" />
        <path d="M-3 -7V-47L-25 -7Z" fill="#ffda72" />
        <path d="M2 -7V-42L22 -7Z" fill="#fffdef" />
      </g>
      <g transform="translate(64 284)" fill="#fcffff">
        <circle r="32" fill="none" stroke="currentColor" opacity=".28" />
        <path d="M0 -36L7 -7L28 0L7 7L0 36L-7 7L-28 0L-7 -7Z" />
        <path d="M0 -36L0 0L7 -7Z" fill="#fa6c43" />
        <path d="M0 36V0L-7 7Z" fill="#258895" />
      </g>
    </svg>
  );
}

export function WorldMap({ g }: { g: Game }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const page = dialog.current!;
    page.showModal();
    return () => page.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="map-page"
      aria-labelledby="map-title"
      onCancel={(e) => {
        e.preventDefault();
        g.panel();
      }}
    >
      <div className="map-frame">
        <button className="shell map-back" onClick={() => g.panel()}>
          <ArrowLeft size={18} />
          回到小岛
        </button>
        <div className="map-layout">
          <div className="chart-wrap">
            <Chart />
            <div className="map-pin">
              <LockKeyhole size={15} />
              <strong>{g.w.name}</strong>
            </div>
          </div>
          <section className="map-copy">
            <span className="map-soon">即将开放</span>
            <h1 id="map-title">世界地图</h1>
            <p>开放后，你可以选择把小岛放上地图，看看其他岛主的造物和玩法。</p>
            <button type="button" disabled aria-describedby="map-local">
              <CloudUpload size={19} />
              同步到世界地图
            </button>
            <small id="map-local">世界只保存在当前浏览器，未上传或公开。</small>
          </section>
        </div>
      </div>
    </dialog>
  );
}
