/* JWT: icon-card catalog + per-scene layouts for sdflow.js (9:16, flow zone y 680..1240). */
(function () {
  const CAT = {
    priya:  { icon: "📱", label: "Priya",       color: "#22c55e" },
    server: { icon: "🖥", label: "Server",      color: "#60a5fa" },
    s1:     { icon: "🖥", label: "Server 1",    color: "#60a5fa" },
    s2:     { icon: "🖥", label: "Server 2",    color: "#60a5fa" },
    s3:     { icon: "🖥", label: "Server 3",    color: "#60a5fa" },
    redis:  { icon: "🗺", label: "Redis",       color: "#ef4444" },
    auth:   { icon: "🔐", label: "Auth",        color: "#a78bfa" },
    api:    { icon: "🖥", label: "API 1",       color: "#60a5fa" },
    api2:   { icon: "🖥", label: "API 2",       color: "#60a5fa" },
    db:     { icon: "🗄", label: "Database",    color: "#22c55e" },
    key:    { icon: "🔑", label: "Secret",      color: "#facc15" },
    orders: { icon: "📦", label: "Orders",      color: "#38bdf8" },
    pay:    { icon: "💳", label: "Payments",    color: "#ec4899" },
    cart:   { icon: "🛒", label: "Cart",        color: "#fb923c" },
  };
  const X = { c1: 225, c2: 540, c3: 855 }, Y = { r1: 730, r2: 880, r3: 1030, r4: 1180 };
  const LAYOUTS = {
    hook:    { priya: [X.c1, Y.r3], server: [X.c3, Y.r3] },
    session: { priya: [X.c1, Y.r1], s1: [X.c3, Y.r1], s2: [X.c3, Y.r2], s3: [X.c3, Y.r3], redis: [X.c1, Y.r4] },
    sign:    { priya: [X.c1, Y.r3], server: [X.c3, Y.r3], key: [X.c3, Y.r1] },
    flow:    { priya: [X.c1, Y.r1], auth: [X.c3, Y.r1], api: [X.c3, Y.r3], api2: [X.c1, Y.r3], db: [X.c2, Y.r4] },
    logout:  { priya: [X.c1, Y.r2], auth: [X.c3, Y.r2], db: [X.c3, Y.r4], redis: [X.c1, Y.r4] },
    rs:      { auth: [X.c2, Y.r1], orders: [X.c1, Y.r3], pay: [X.c2, Y.r3], cart: [X.c3, Y.r3] },
  };
  const EDGES = {
    hook: [["priya", "server"]],
    session: [["priya", "s1"], ["priya", "s2"], ["priya", "s3"], ["s1", "redis"], ["s2", "redis"], ["s3", "redis"]],
    sign: [["priya", "server"], ["key", "server"]],
    flow: [["priya", "auth"], ["priya", "api"], ["priya", "api2"], ["api", "db"]],
    logout: [["priya", "auth"], ["auth", "db"], ["auth", "redis"]],
    rs: [["auth", "orders"], ["auth", "pay"], ["auth", "cart"]],
  };
  window.JwtFlow = function (el, layout, opts = {}) {
    const pos = LAYOUTS[layout], nodes = {};
    Object.keys(pos).forEach((id) => { nodes[id] = Object.assign({}, CAT[id], { x: pos[id][0], y: pos[id][1] }); });
    return SD.Flow(el, Object.assign({ nodes, edges: EDGES[layout], card: { w: 290, h: 100 } }, opts));
  };
})();
