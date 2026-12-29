import { design } from "./index";
import type { Change, Data, Work } from "../engine/types";

// Bundles are additive. A law can act only on its own newly-created objects.
// The body runs in the same QuickJS guest as a player-created law.
type Part = [slug: string, x: number, z: number, data?: Data];
type Scene = {
  title: string;
  detail: string;
  en: string;
  parts: Part[];
  body: string;
};
export const scenes: Scene[] = [
  {
    title: "星空鲸的金色雨",
    detail: "轻触小鲸，看它跃起撒下金星。",
    en: "Tap the whale to make it leap and shower the island with stars.",
    parts: [
      ["whale", 0, 2.2, { y: 2.1 }],
      ["stars", 0, 2.2, { visible: false }],
    ],
    body: `if (tapped(whale) || mem.start == null) mem.start=now;
    const progress = (now-mem.start)/24;
    if(progress < 1) {
      const y=whale.base.y+1.8*Math.sin(progress*Math.PI);
      show(whale,{y,flutter:2},"小鲸跃向天空");
      show(stars,{anchor:whale.id,dy:-0.8,visible:true,strength:1.25},"鲸尾抖落金星",whale);
    }`,
  },
  {
    title: "彩虹桥上的小猴",
    detail: "小猴沿着拱桥来回走，翻过桥顶再下坡。",
    en: "The monkey walks across the rainbow bridge and back.",
    parts: [
      ["monkey", -2.8, 2.65, { size: 0.74 }],
      ["arch", 0, 2.65, { yaw: Math.PI / 2, altitude: 0.6 }],
    ],
    body: `const angle=arch.d.yaw, span=arch.d.span*arch.d.size;
    const u=(1-Math.cos((now-(mem.start??=now))*Math.PI/72))/2;
    const along=(u-.5)*span;
    const point={x:arch.x+Math.sin(angle)*along,z:arch.z+Math.cos(angle)*along};
    go(monkey,point,.16,"沿彩虹桥前进");
    show(monkey,{altitude:(arch.d.altitude??.6)+(4*arch.d.arch*u*(1-u)+arch.d.rise*u)*arch.d.size+.012},"跟随桥面起伏",arch);`,
  },
  {
    title: "小象晚安",
    detail: "夜晚小象回屋睡觉，梦泡泡飘起来。",
    en: "The elephant goes home at night and dreams until sunrise.",
    parts: [
      ["elephant", 2, 1.5, { size: 0.6 }],
      ["lodge", 2, -1, { size: 0.74 }],
      ["dreams", 2, -1, { visible: false }],
    ],
    body: `if(night){
    if(dist(elephant,lodge)>.18)go(elephant,lodge,.09,"天黑了，小象回家");
    else {
      show(elephant,{still:true,sleeping:true,walking:false,action:"熟睡"},"小象睡着了",lodge);
      show(dreams,{anchor:elephant.id,visible:true,dy:1.55},"梦泡泡飘出屋顶",elephant);
    }
  }`,
  },
  {
    title: "流星飞鲨",
    detail: "鲨鱼载着星星绕岛飞行，留下闪亮的尾迹。",
    en: "The shark circles the island with a trail of shooting stars.",
    parts: [
      ["shark", 0, 6.8, { y: 1.5 }],
      ["saddle", 0, 6.8],
    ],
    body: `const a=(now-(mem.start??=now))*.019;
    go(shark,{x:6.8*Math.sin(a),z:6.8*Math.cos(a)},.16,"绕岛飞行");
    show(shark,{y:1.5+.55*Math.sin(3*a),yaw:a+Math.PI/2},"穿过海风");
    show(saddle,{anchor:shark.id,dy:-1.04,yaw:a+Math.PI/2},"星星跟着飞鲨",shark);`,
  },
  {
    title: "海湾追逐",
    detail: "泳者划水绕岛，鳄鱼在身后追着水花。",
    en: "The swimmer circles the bay while a crocodile follows the splashes.",
    parts: [
      ["swimmer", 0, 7.2],
      ["splash", 0, 7.2],
      ["crocodile", -3, 6.55],
    ],
    body: `const a=(now-(mem.start??=now))*.016;
   go(swimmer,{x:7.2*Math.sin(a),z:7.2*Math.cos(a)},.15,"环岛游泳");
   show(swimmer,{yaw:a+Math.PI/2},"朝前划水");
   show(splash,{anchor:swimmer.id,dy:-1.62},"水花四溅",swimmer);
   go(crocodile,{x:7.2*Math.sin(a-.45),z:7.2*Math.cos(a-.45)},.15,"追着水花游");
   show(crocodile,{jawOpen:.35+.3*Math.sin(a*9),yaw:a-.45+Math.PI/2},"鳄鱼张开嘴巴");`,
  },
  {
    title: "风里的热气球",
    detail: "调高风力，两只彩纸气球会升高、旋转。",
    en: "The stronger the wind, the higher the two balloons float.",
    parts: [
      ["balloon", -1.7, 1],
      ["balloon", 1.7, 1, { color: "#37bba4" }],
    ],
    body: `const breeze=Math.min(wind,2);
   show(balloon,{y:1.3+breeze*1.6,loft:breeze,spin:.2*breeze},"风托起红气球");
   show(balloon2,{y:1.8+breeze*1.9,loft:breeze,spin:-.25*breeze},"绿气球飞得更高");`,
  },
  {
    title: "孔雀的晨曦金冠",
    detail: "白天戴皇冠、展开尾羽，夜晚收起。",
    en: "The peacock wears a crown and fans its tail in daylight.",
    parts: [
      ["peacock", 0, 2],
      ["crown", 0, 2, { size: 0.54 }],
    ],
    body: `show(peacock,{spread:night?0:1},"随昼夜开合尾羽");
    show(crown,{anchor:peacock.id,visible:!night,dy:-.45,dz:.2},"白天戴上金冠",peacock);`,
  },
];

export function assemble(scene: Scene): Work {
  const prefix = "scene_" + crypto.randomUUID().replaceAll("-", "");
  const ops: Change[] = [];
  const names: string[] = [];
  const bindings: string[] = [];
  for (const [slug, x, z, data] of scene.parts) {
    let name = slug;
    let index = 1;
    while (names.includes(name)) name = slug + ++index;
    const id = prefix + "_" + ops.length;
    names.push(name);
    bindings.push("const " + name + " = find(" + JSON.stringify(id) + ");");
    ops.push({ op: "create", id, kind: design(slug).kind, x, z, data });
  }
  const code = [...bindings, "if (!(" + names.join(" && ") + ")) return;", scene.body].join("\n");
  return {
    ops,
    cn: scene.title,
    en: scene.en,
    species: [],
    laws: [{ id: prefix, title: scene.title, en: scene.en, code }],
  };
}
