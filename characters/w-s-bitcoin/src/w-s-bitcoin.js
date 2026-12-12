(() => {
  "use strict";
  const BL = window.BL;
  const { geometry, pushVert, face, tube, lathe, merge } = BL.models;
  const { hexToRgb } = BL.math;
  const beveledStone = (outline, center, bodyDepth, edgeDepth, color, chipColor) => {
    const geo = geometry(), innerFront = [], innerBack = [], outerFront = [], outerBack = [];
    const bodyHalf = bodyDepth / 2, edgeHalf = edgeDepth / 2;
    for (let i = 0; i < outline.length; i++) {
      const point = outline[i], inset = 0.68 + (i % 3) * 0.025;
      const x = center[0] + (point[0] - center[0]) * inset;
      const y = center[1] + (point[1] - center[1]) * inset;
      const shoulder = bodyHalf * (0.84 + (i % 4) * 0.04);
      innerFront.push(pushVert(geo, x, y, shoulder));
      innerBack.push(pushVert(geo, x, y, -shoulder));
      outerFront.push(pushVert(geo, point[0], point[1], edgeHalf));
      outerBack.push(pushVert(geo, point[0], point[1], -edgeHalf));
    }
    const front = pushVert(geo, center[0], center[1], bodyHalf);
    const back = pushVert(geo, center[0], center[1], -bodyHalf);
    const stone = hexToRgb(color), chip = hexToRgb(chipColor);
    for (let i = 0; i < outline.length; i++) {
      const next = (i + 1) % outline.length;
      face(geo, [front, innerFront[i], innerFront[next]], stone);
      face(geo, [back, innerBack[next], innerBack[i]], stone);
      face(geo, [innerFront[i], outerFront[i], outerFront[next]], i % 3 ? chip : stone);
      face(geo, [innerFront[i], outerFront[next], innerFront[next]], i % 3 ? stone : chip);
      face(geo, [innerBack[i], outerBack[next], outerBack[i]], i % 3 ? chip : stone);
      face(geo, [innerBack[i], innerBack[next], outerBack[next]], i % 3 ? stone : chip);
      face(geo, [outerFront[i], outerBack[i], outerBack[next], outerFront[next]], i % 3 ? chip : stone);
    }
    return geo;
  };
  const stoneAxeGeometry = (h, slim = false) => {
    const u = h / 16, pieces = [], thin = slim ? 0.75 : 1, head = slim ? 0.9 : 1, seat = 12.7;
    const wood = "#4a2b16", woodShade = "#2f1a0d", woodLight = "#68401f";
    const stone = "#68635a";
    const stoneChip = "#918a7c";
    const profile = (points) => points.map(([x, y]) => [x * 0.84 * head * u, (seat + (y - seat) * head) * u]);
    pieces.push(
      tube({
        rings: 12, segments: 8,
        path: (t) => ({ x: Math.sin(t * Math.PI) * (slim ? 0.15 : 0.7) * u, y: (-3 + t * 16.6) * u, z: Math.sin(t * Math.PI * 2) * 0.08 * u }),
        radius: (t) => (1.08 + 0.16 * Math.cos(t * Math.PI * 2) + 0.16 * t) * thin * u,
        colorFn: (t) => t < 0.22 ? woodShade : t > 0.72 ? wood : woodLight
      }),
      lathe({ profile: [[0, -3 * u], [1.45 * thin * u, -2.85 * u], [1.3 * thin * u, -2.3 * u], [1.15 * thin * u, -2.05 * u]], segments: 8, color: woodShade })
    );
    pieces.push(
      beveledStone(profile([[0, 14.1], [-2.3, 14.75], [-4.8, 14.95], [-6.7, 14.3], [-7.65, 13.05], [-7.85, 11.65], [-7.25, 10.4], [-6.1, 9.55], [-4.4, 9.3], [-2.75, 9.85], [-0.95, 10.75], [0.6, 11.35], [2.25, 11.55], [3.75, 11.25], [4.9, 11.7], [6.4, 12.5], [7.25, 13.25], [6, 14], [4.25, 14.5], [2.35, 14.65]]),
        [0, seat * u], 2.3 * head * u, 0.12 * u, stone, stoneChip)
    );
    pieces.push(
      beveledStone(profile([[-1.25, 13.7], [1.2, 14.05], [0.45, 15.95], [-0.3, 17], [-0.9, 15.15]]),
        [0, (seat + 2.2 * head) * u], 2.15 * head * u, 0.1 * u, stone, stoneChip)
    );
    const axe = merge(...pieces);
    axe.stoneAxe = true;
    axe.weaponLength = 20 * u;
    return axe;
  };
  const gold = "#ef9f24", sun = "#ffda69", bronze = "#9a4918", ink = "#241419";
  const jade = "#108c8a", deep = "#103d49", hide = "#58301d", ivory = "#ffe3ae";
  const coin = (g) => {
    const H = BL.heroBody, F = H.FRONT;
    const disk = (r, z) => Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6;
      return [Math.sin(a) * r, 1.21 + r * Math.cos(a), z];
    });
    H.slab(g, disk(1.37, 2.23), F, 0.46, 0.92, gold, bronze);
    H.slab(g, disk(1.22, 2.69), F, 0.09, 0.92, sun, gold);
    H.slab(g, disk(1.03, 2.78), F, 0.06, 0.93, deep, bronze);
    const bar = (l, r, b, t) => H.poly(g, H.rect(l, r, 1.21 + b, 1.21 + t, 2.86), sun, F, 0.24);
    for (const x of [-0.22, 0.22]) {
      bar(x - 0.08, x + 0.08, 0.61, 0.84);
      bar(x - 0.08, x + 0.08, -0.84, -0.61);
    }
    for (const y of [-0.52, 0, 0.52]) bar(-0.57, 0.39, y - 0.09, y + 0.09);
    for (const y of [-0.43, 0.09]) {
      bar(-0.39, -0.16, y, y + 0.34);
      bar(0.28, 0.55, y, y + 0.34);
    }
  };
  const sprig = (g) => {
    const H = BL.heroBody, size = 0.66;
    const rows = [[0, 0, 0, 0], [1.01, 1.07, 0.92, 0.19], [2.71, 1.75, 1.22, 0.47],
      [4.09, 1.78, 0.73, 0.99], [5.37, 1.23, 0, 1.68]];
    let last;
    for (const [x, y, w, z] of rows) {
      const p = (a, b) => [0.32 - (x + a * 0.19) * size, 8.04 + (y + a * 0.76) * size, -0.67 + (z - a * 0.68 + b) * size];
      const row = [p(-w, 0), p(0, w * 0.24), p(w, 0)];
      if (last) for (let j = 0; j < 2; j++) {
        const patch = [last[j], last[j + 1], row[j + 1], row[j]];
        if (last[0][0] === last[1][0]) patch.shift();
        if (!w) patch.pop();
        H.both(g, patch, j ? "#96d83e" : "#299d53", j ? "#308431" : "#176043");
      }
      last = row;
    }
  };
  const appleHead = (u) => {
    const g = geometry(), H = BL.heroBody, F = H.FRONT;
    const red = "#d52b24", crimson = "#941623", hair = "#32191b", chestnut = "#6c3723";
    const crown = "#e6321c", rim = [7.12, 0.61, 0.58, 0.33, 0.05, -0.58];
    H.loft(g, [rim, [7.05, 0.27, 0.26, 0.14, 0.05, -0.58]], crown, [false, true]);
    for (const panel of g.faces) panel.i.reverse();
    H.loft(g, [[0.05, 1.93, 1.84, 0.86], [1.04, 2.97, 2.86, 1.09, 0, -0.09],
      [2.36, 3.44, 3.28, 0.74, 0, -0.3, [1.79, 1.77]], [4.23, 3.6, 3.28, 0.84, 0, -0.3, [1.83, 1.77]],
      [5.41, 3.49, 3.21, 1.34, 0, -0.35], [6.34, 2.86, 2.67, 1.28, 0, -0.45],
      [6.93, 1.91, 1.65, 0.87, 0, -0.48], rim],
      [crimson, "#b22022", red, "#e73623", "#f04324", crown, crown], [true, false]);
    H.loft(g, [[-2.49, 0.72, 0.82, 0.4, 0, 2.6], [-1.41, 2.17, 1.43, 0.67, 0, 2.79],
      [-0.21, 2.95, 1.95, 0.96, 0, 2.46], [1.37, 3.24, 1.54, 0.7, 0, 2.18], [1.94, 2.53, 0.93, 0.56, 0, 2.41]], [ink, hair, "#46201c", ink]);
    for (const side of [-1, 1]) {
      const p = (x, y, z) => [x * side, y, z];
      const brow = [[0.02, 3.33], [0.19, 4.08], [2.36, 4.89], [3.39, 4.52], [2.63, 3.97], [0.81, 3.23]];
      H.slab(g, brow.map(([x, y]) => p(x, y, 2.36)), F, 1.35, 0.87, hair, "#29141a");
      H.poly(g, [p(0.35, 3.95, 3.73), p(2.38, 4.7, 3.73), p(2.87, 4.52, 3.73)], chestnut, F);
      const cheek = [p(0.72, 1.85, 2.56), p(1.63, 2.34, 2.92), p(2.82, 2.53, 2.83), p(3.53, 2.28, 1.76), p(2.96, 1.29, 1.85)];
      const ridge = p(2.53, 1.99, 3.43);
      for (let i = 0; i < cheek.length; i++) H.poly(g, [cheek[i], cheek[(i + 1) % cheek.length], ridge], i < 2 ? "#ee4324" : crimson, F);
      const stripe = (y, z) => p(3.46 + (y - 2.36) * 0.16 / 1.87, y, z);
      for (let i = 0; i < 3; i++) {
        const y = 4.05 - i * 0.41;
        H.poly(g, [stripe(y, 2.12), stripe(y - 0.24, 2.12), stripe(y - 0.79, -0.75)], ivory, [side, 0, 0]);
      }
      for (let i = 0; i < 3; i++) {
        const x = 0.62 + i * 0.94, z = 4.24 - 0.27 * i;
        const root = p(x, 1.3 + i * 0.11, 3.49), spine = p(x, -0.27, z + 0.48);
        const end = p(x * 0.94, -2.56 + i * 0.63, z - 0.91);
        for (const s of [-1, 1]) {
          const edge = p(x + s * 0.72, 0.16, z - 0.05);
          H.poly(g, [root, spine, edge], s > 0 ? chestnut : hair, F);
          H.poly(g, [edge, spine, end], s > 0 ? "#52261d" : ink, F);
        }
      }
      H.slab(g, [[0, 1.79], [0.59, 2.04], [1.53, 1.51], [2.09, 0.53], [0.47, 0.91]].map(([x, y]) => p(x, y, 3.36)), F, 1.17, 0.88, chestnut, hair);
      H.loft(g, [[-0.61, 0.29, 0.33, 0.13, side * 1.83, 4.06], [0.03, 0.64, 0.67, 0.29, side * 2.01, 4.28],
        [0.36, 0.62, 0.63, 0.28, side * 2.19, 4.43], [1, 0.5, 0.52, 0.25, side * 2.5, 4.54],
        [1.94, 0.29, 0.32, 0.13, side * 2.84, 4.52], [2.86, 0.035, 0.04, 0.016, side * 2.88, 4.31]],
        [bronze, gold, "#efc591", ivory, "#fff7d8"]);
    }
    sprig(g);
    H.loft(g, [[-3.53, 0.11, 0.12, 0.05, 0, 3.43], [-3, 0.62, 0.5, 0.24, 0, 3.7],
      [-2.67, 0.48, 0.45, 0.19, 0, 3.81], [-2.53, 0.62, 0.56, 0.21, 0, 3.81],
      [-2.09, 0.67, 0.6, 0.28, 0, 3.87], [-1.94, 0.61, 0.55, 0.27, 0, 3.87],
      [-0.79, 0.88, 0.68, 0.35, 0, 4.03]], [hair, chestnut, bronze, gold, sun, "#56291b"]);
    H.noseBlock(g, H.rect(-1.09, 1.09, 1.66, 3.73, 2.94, 0.47), F, 1.67, "#bc1b19", crimson);
    H.poly(g, [[-0.34, 5.53, 2.85], [0, 5.01, 3.02], [0.34, 5.53, 2.85], [0, 5.99, 2.53]], sun, F, 0.14);
    const rings = 4, segments = 6;
    const stalk = tube({ rings, segments, path: (t) => ({ x: 0.54 * t * t, y: 6.26 + 2.73 * t, z: -0.5 - 0.26 * t }), radius: (t) => 0.4 - 0.16 * t, colorFn: () => hide });
    BL.models.face(stalk, Array.from({ length: segments }, (_, i) => rings * segments + i), hexToRgb("#995326"));
    const face = (closed) => {
      const eyes = geometry();
      for (const side of [-1, 1]) {
        const patch = (outline, z, color, glow) => H.poly(eyes, outline.map(([x, y]) => [side * x, y, z]), color, F, glow);
        patch([[0.72, 3.41], [2.84, 4.01], [2.78, 2.61], [2.27, 2.29], [0.78, 2.52]], 3.04, closed ? crimson : ink);
        if (closed) {
          patch([[0.84, 2.89], [2.72, 3.1], [2.53, 2.89], [1.13, 2.74]], 3.09, ink);
          continue;
        }
        patch([[0.85, 3.26], [2.67, 3.78], [2.58, 2.81], [2.07, 2.51], [0.94, 2.66]], 3.09, "#ffedcb");
        patch(H.rect(1.05, 2.13, 2.54, 3.49, 0, 0.24), 3.13, "#ff8909", 0.53);
        patch(H.rect(1.31, 1.9, 2.67, 3.43, 0, 0.1), 3.17, "#251019");
        patch(H.rect(1.68, 1.93, 3.08, 3.34, 0), 3.19, "#fffde7", 0.85);
      }
      return H.scaled(merge(g, stalk, eyes), u);
    };
    return { headOpen: face(false), headClosed: face(true) };
  };
  const python = (ride) => {
    const path = ride ? [[-11, -12, 27], [-25, -11, 27], [-27, 10, 25], [-12, 30, 24], [21, 29, 28], [34, 48, 27], [36, 80, 10],
      [31, 82, -18], [0, 79, -31], [-31, 78, -18], [-36, 74, 9], [-24, 60, 33]] :
      [[12, 1, -108], [20, 3, -94], [10, 5, -80], [-21, 8, -71], [-33, 9, -46], [-4, 9, -26],
      [32, 9, -14], [31, 9, 13], [3, 9, 26], [-23, 10, 28], [-23, 38, 43], [-12, 46, 60]];
    const g = geometry(), points = [], [x, y, z] = path[11], parts = [g], sides = 16;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) {
      const t = j / 7;
      points.push(path[i].map((v, k) => v + ((path[Math.max(0, i - 1)][k] - v) * (1 - t) ** 2 +
        (path[Math.min(11, i + 1)][k] - v) * t * t) / 2));
    }
    for (const [d, w, h] of [[4, 10, 6], [9, 11.8, 6.4], [15, 10.7, 6.2], [21, 8, 4.9], [26, 7, 4], [28, 5, 3]]) points.push([x, y, z + d, w, h]);
    const ink = "#201e17", gold = "#f7ae30", moss = "#617539", cream = "#ffe4a4", sand = "#d9a14d";
    points.forEach((p, i) => {
      const [a, b, c, w = Math.min(10, 1 + i * .34, 6.3 + (83 - i) * .2), h = .91 * w] = p;
      const [dx, dy, dz] = points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(0, i - 1)][k]);
      const l = Math.hypot(dx, dz), m = Math.hypot(l, dy);
      for (let j = 0; j < sides; j++) {
        const u = j * Math.PI / 8, r = w * Math.cos(u), s = h * Math.sin(u);
        const n = pushVert(g, a + (dz * r - dx * dy * s / m) / l, b + s * l / m, c - (dx * r + dz * dy * s / m) / l);
        if (!i) continue;
        const q = j === sides - 1 ? n - j : n + 1, f = Math.floor(Math.abs(j - 3.5));
        const d = Math.abs((i + (j > 3 ? 1 : 0)) % 9 - 4), spot = f + d;
        const color = i >= 84 ? (j >= 8 ? cream : f === 3 ? ink : f === 2 ? sand : moss) :
          j >= 10 && j <= 13 ? cream : spot < 2 ? "#9b652c" : spot < 3 ? sand : spot < 5 ? ink :
          spot >= 8 ? cream : spot === 7 ? ink : (i + j) % 3 ? moss : "#768944";
        face(g, [n - sides, q - sides, q, n], hexToRgb(color));
      }
    });
    const tip = pushVert(g, x, y, z + 29), end = tip - sides;
    face(g, Array.from({ length: sides }, (_, i) => sides - 1 - i), hexToRgb(ink));
    for (let i = 0; i < sides; i++) face(g, [end + i, end + (i + 1) % sides, tip], hexToRgb(i < 8 ? moss : cream));
    for (const side of [-1, 1]) {
      const eye = (a, b, c, w, h, d, color) => parts.push(BL.models.bevelBox({ w, h, d, color, offset: { x: x + side * a, y: y + b, z: z + c } }));
      eye(9.6, 2, 16, 3.8, 5.5, 6.8, ink);
      eye(10.5, 2, 16.5, 3, 4.5, 5, gold);
      eye(11.4, 2, 17.4, 2, 4, 1.2, ink);
      eye(12, 3.3, 18, 1, 1, 1, "#fffde5");
      eye(5, 1, 27, 2, 1.6, 2, ink);
      eye(4, -.3, 27, 5.5, .6, 2.2, ink);
      parts.push(tube({ rings: 5, segments: 5, path: t => ({ x: x + side * 2 * t ** 3, y: y - .5 - t, z: z + 28 + 11 * t }),
        radius: t => .65 - .56 * t, colorFn: () => "#ca2d49" }));
    }
    return BL.heroBody.scaled(merge(...parts), .01);
  };
  BL.characters.add({
    handle: "w-s-bitcoin",
    joined: 1788800916,
    lastCommit: 1788178261,
    look: { frame: 2, skin: "#da854e", height: 1.22, portrait: { min: [-1, -2, 0], max: [7, 7, 8] }, stoneAxe: true, hairless: true },
    dress: {
      extras(k) {
        const pet = k.parts.dog = BL.scene.createNode({ geometry: python(false), position: { x: 1, y: -k.legH, z: 0 } });
        pet.skins = { neck: python(true) };
        BL.scene.addChild(k.root, pet);
      },
      model(k) {
        const body = BL.bodyFrameV2.build(k, { buckle: coin });
        k.parts.head.position.y = 8.61 * k.u;
        return { ...body, ...appleHead(0.87 * k.u) };
      },
      skull(k, v) {
        const apple = k.color("#c8342a"), appleDk = k.color("#8f231b");
        const appleJ = k.jit(apple, appleDk, 0.14);
        v.fill(-1, 7, 0, 7, -1, 5, appleJ);
        for (let x = -1; x <= 7; x++) {
          for (let z = -1; z <= 5; z++) {
            const rim = x === -1 || x === 7 || z === -1 || z === 5;
            if (rim) v.del(x, 7, z);
            if (x === -1 || x === 7 || z === -1) v.del(x, 0, z);
          }
        }
        v.fill(1, 5, 0, 1, 6, 6, appleJ);
        v.set(3, 8, 2, k.P.wood);
        v.set(3, 9, 2, k.P.wood);
        v.set(4, 9, 2, k.color("#4f8a3d"));
        k.nose = [appleDk, apple];
        return true;
      },
      club: (k) => ({ default: stoneAxeGeometry(k.h * 0.9, BL.models.STYLE === "R"), rest: { x: 0, y: Math.PI / 2, z: 0.24 }, carry: { x: 0, y: Math.PI / 2, z: 0.95 } }),
      mark(k, v) {
        const P = k.P;
        for (let x = 0; x <= 6; x++) {
          for (let y = 0; y <= 1; y++) {
            v.set(x, y, 7, P.hair);
            for (let z = 5; z <= 6; z++) if (v.get(x, y, z) === P.stubble) v.set(x, y, z, P.hair);
          }
        }
        for (const x of [0, 6]) {
          v.set(x, 0, 7, P.stubble);
          v.set(x, 1, 7, P.stubble);
          v.del(x, 0, 6);
        }
        v.set(1, 0, 7, P.white);
        v.set(5, 0, 7, P.white);
      }
    }
  });
})();
