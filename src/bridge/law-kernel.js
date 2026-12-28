// Only evaluated by the isolated guest. Each rule receives its own copy of this tick.
globalThis.makeLaw = (body) => {
  // Give the generated body its own function scope. Its locals may shadow
  // host names without redeclaring parameters or destructured bindings.
  const fn = Function(
    "g",
    '"use strict"; const {all,now,day,hour,minute,night,weather,wind,temperature,mem,called,words,find,of,dist,near,closest,every,roll,set,show,go,spawn,remove,env,say,tapped}=g;\nreturn (function(){\n' +
      body +
      "\n})();",
  );
  return function (raw) {
    const state = JSON.parse(raw),
      effects = [],
      { all, now, mem } = state;
    const find = (id) => all.find((e) => e.id === id || e.name === id);
    const of = (kind) => all.filter((e) => e.kind === kind);
    const dist = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.z - b.z) : Infinity);
    const near = (a, r, arr = all) => arr.filter((b) => a !== b && dist(a, b) <= r);
    const closest = (a, arr = all) =>
      arr.filter((b) => b !== a).sort((b, c) => dist(a, b) - dist(a, c))[0];
    const put = (op, e, props, why, because) => {
      if (!e && ["set", "show", "go", "remove"].includes(op)) return;
      if (effects.length >= 192) throw Error("Too many effects per tick");
      effects.push({
        op,
        id: typeof e === "string" ? e : e?.id,
        ...props,
        reason: why || "",
        because: (Array.isArray(because) ? because : [because])
          .filter(Boolean)
          .map((x) => (typeof x === "string" ? x : x.id)),
      });
    };
    let s = state.rand | 0;
    const roll = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
    Math.random = roll;
    fn({
      ...state,
      find,
      of,
      dist,
      near,
      closest,
      roll,
      every: (n, offset = 0) => (now - offset) % n === 0,
      tapped: (e) => !!e && e.touched === now,
      set: (e, data, why, b) => put("set", e, { data }, why, b),
      show: (e, data, why, b) => put("show", e, { data }, why, b),
      go: (e, q, speed = 0.06, why) => {
        if (q) put("go", e, { x: q.x, z: q.z, data: { speed } }, why, q);
      },
      spawn: (kind, x, z, data = {}, why, b) => put("spawn", null, { kind, x, z, data }, why, b),
      remove: (e, why) => put("remove", e, {}, why),
      env: (data, why, b) => put("env", null, { data }, why, b),
      say: (en, why, b) => put("say", null, { en }, why, b),
    });
    return JSON.stringify({ effects, memory: mem });
  };
};
