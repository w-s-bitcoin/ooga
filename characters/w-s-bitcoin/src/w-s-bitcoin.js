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
    const leather = geometry(), edge = hexToRgb("#a77651"), underside = hexToRgb("#573720");
    const bind = (parts, height, angle, width, lift, tone) => {
      const nx = Math.cos(angle), ny = Math.sin(angle), centerY = height * u, hide = hexToRgb(tone);
      const sections = parts.map(({ verts, faces }) => {
        const points = [];
        for (let i = 0; i < verts.length; i += 3) {
          const x = verts[i] / u, y = (verts[i + 1] - centerY) / u;
          points.push([nx * x + ny * y, nx * y - ny * x, verts[i + 2] / u]);
        }
        return { points, faces };
      });
      const sides = 20, step = Math.PI * 2 / sides;
      const around = Array.from({ length: sides }, (_, i) => [Math.cos(i * step), Math.sin(i * step)]);
      const rim = (offset) => {
        const support = Array(sides).fill(-Infinity);
        for (const { points, faces } of sections) for (const { i: indices } of faces) {
          let a = points[indices[indices.length - 1]];
          for (const index of indices) {
            const b = points[index];
            if ((a[0] < offset) !== (b[0] < offset)) {
              const t = (offset - a[0]) / (b[0] - a[0]);
              const y = a[1] + t * (b[1] - a[1]), z = a[2] + t * (b[2] - a[2]);
              for (let j = 0; j < sides; j++) support[j] = Math.max(support[j], y * around[j][0] + z * around[j][1]);
            }
            a = b;
          }
        }
        return support;
      };
      const rings = [-1, 1].map(side => {
        const offset = side * width / 2, support = rim(offset);
        return [0, 1].map(outer => around.map(([c, s], i) => {
          const next = (i + 1) % sides, pad = lift + 0.075 * outer;
          const tangent = (support[next] + pad - (support[i] + pad) * Math.cos(step)) / Math.sin(step);
          const y = (support[i] + pad) * c - tangent * s, z = (support[i] + pad) * s + tangent * c;
          const x = offset - side * 0.035 * outer;
          return pushVert(leather, (nx * x - ny * y) * u, centerY + (ny * x + nx * y) * u, z * u);
        }));
      });
      const layers = [rings[0][0], rings[0][1], rings[1][1], rings[1][0]];
      for (let k = 0; k < 4; k++) for (let i = 0; i < sides; i++) {
        const ring = layers[k], next = layers[(k + 1) % 4], j = (i + 1) % sides;
        face(leather, [ring[i], ring[j], next[j], next[i]], k === 1 ? hide : k === 3 ? underside : edge);
      }
    };
    bind(pieces, seat, 0.53, 0.54 * head, 0.035, "#805235");
    bind(pieces, seat, -0.53, 0.54 * head, 0.15, "#976644");
    bind([pieces[3]], seat + 1.67 * head, Math.PI / 2, 0.44 * head, 0.035, "#885939");
    for (const y of [10.52, 10.96]) bind([pieces[0]], seat + (y - seat) * head, 1.51, 0.42 * head, 0.045, "#865938");
    pieces.push(leather);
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
    // Keep the original 84 flexible rings. The rigid skull has fourteen sections
    // from the neck flare to the nose, with a separate lip edge over the jaw.
    const skull = [[2, 7.7, 5.48], [4, 9.55, 5.52], [6.5, 11.61, 5.76], [9, 12.17, 6.12],
      [11, 11.95, 6.2], [13.5, 10.87, 6.02], [15.8, 9.81, 5.75], [17.4, 9.08, 5.52],
      [19, 8.2, 5.25], [21.6, 7.21, 4.78], [24.2, 6.62, 4.38], [26.5, 6.12, 4.14],
      [28.2, 4.98, 3.7], [29, 2.98, 2.82]];
    const rim = [[1,-.18],[.984,.18],[.83,.62],[.53,.91],[0,1],[-.53,.91],[-.83,.62],[-.984,.18],
      [-1,-.18],[-.983,-.235],[-.9,-.55],[-.61,-.8],[0,-.91],[.61,-.8],[.9,-.55],[.983,-.235]];
    const ink = "#221914", cream = "#f6deb0";
    const headScale = (i, j) => {
      const k = j < 8 ? Math.min(j, 7 - j) : Math.min(j - 8, 15 - j) + 4;
      if (k === 4) return i > 1 ? "#321f17" : "#906139";
      if (k === 5) return i % 3 === 0 ? "#d9aa69" : "#efd095";
      if (k > 5) return i % 4 === 0 ? "#eed4a1" : cream;
      if (k === 0) return i < 7 ? (i <= 1 ? "#57361c" : "#352219") : i < 12 ? "#e6b76a" : "#bc803f";
      if (k === 1) return i === 6 || i === 7 ? ink : i < 6 ? "#f0c57e" : i === 11 ? "#694125" : "#90512a";
      if (k === 2) return i < 6 || i === 9 ? "#4e2f20" : i < 9 ? "#ae743b" : "#84512c";
      return i === 4 || i === 5 || i === 9 ? "#77432a" : i % 2 ? "#a86a34" : "#995d2c";
    };
    const scale = (i, j) => {
      const side = j > 3 && j < 12 ? 1 : 0;
      const f = Math.min(Math.abs(j - 3.5), 16 - Math.abs(j - 3.5)) - .5;
      const grain = Math.sin(i * 74.13 + j * 38.23) + Math.cos(i * 5.73 - j * 17.43);
      if (f >= 6) return f === 6 && grain > 1 ? "#d4a367" : grain > 0 ? "#f5d8a4" : "#e7c38d";
      const phase = i + 1.1 * Math.sin(.39 * i) + .44 * Math.sin(.97 * j) + .19 * grain;
      const saddle = Math.abs((phase + 5.5) % 11 - 5.5) + 1.18 * f;
      const flank = Math.hypot((Math.abs((phase + side * 2.3) % 11 - 5.5)) * .79, (f - 3.85) * 1.08);
      if (i > 77 && f === 3) return ink;
      if (saddle < 2.3) return grain > .4 ? "#bd8044" : "#a2642a";
      if (saddle < 3.37) return "#e5a957";
      if (flank < 1.13) return grain > 0 ? "#563421" : ink;
      if (flank < 2.42) return grain > 0 ? "#d89d52" : "#c3883d";
      if (f === 5 && grain > -.55) return "#e5b26c";
      return grain > .4 ? "#49301e" : "#291b18";
    };
    const connect = (i, j, n, tone, split) => {
      const q = j === sides - 1 ? n - j : n + 1;
      const color = hexToRgb(tone);
      if (!split) return face(g, [n - sides, q - sides, q, n], color);
      const shine = color.map(c => Math.min(255, Math.round(c * (1.08 + .065 * Math.sin(i * 2.5 + j * 7.3)))));
      if ((i + j) % 2) {
        face(g, [n - sides, q - sides, q], color);
        face(g, [n - sides, q, n], shine);
      } else {
        face(g, [n - sides, q - sides, n], shine);
        face(g, [q - sides, q, n], color);
      }
    };
    points.forEach(([a, b, c], i) => {
      const w = Math.min(10.42 - .0019 * (i - 44) ** 2, .42 + i * .332, 6.02 + (83 - i) * .195);
      const [dx, dy, dz] = points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(0, i - 1)][k]);
      const l = Math.hypot(dx, dz), m = Math.hypot(l, dy);
      for (let j = 0; j < sides; j++) {
        const u = j * Math.PI / 8, r = w * Math.cos(u), s = w * .91 * Math.max(-.92, Math.sin(u));
        const n = pushVert(g, a + (dz * r - dx * dy * s / m) / l, b + s * l / m, c - (dx * r + dz * dy * s / m) / l);
        if (i) connect(i, j, n, scale(i, j), j < 10 || j > 13);
      }
    });
    skull.forEach(([d, w, h], i) => {
      for (let j = 0; j < sides; j++) {
        const [a,b] = rim[j];
        const n = pushVert(g, x + a * w, y + b * h, z + d);
        connect(i, j, n, headScale(i, j), j < 8);
      }
    });
    const tip = pushVert(g, x, y - .5, z + 29.5), end = tip - sides;
    face(g, Array.from({ length: sides }, (_, i) => sides - 1 - i), hexToRgb(ink));
    for (let i = 0; i < sides; i++) face(g, [end + i, end + (i + 1) % sides, tip], hexToRgb(i < 8 ? "#bb8445" : cream));
    for (const side of [-1, 1]) {
      // 80 vertices of detail per side, keeping the original rig's total vertex count.
      const patch = (indices, color) => face(g, side > 0 ? indices : indices.reverse(), hexToRgb(color));
      const oval = (n, a, b, d, h, w, slope) => Array.from({ length: n }, (_, i) => {
        const phi = i * 2 * Math.PI / n, dy = h * Math.cos(phi), dz = w * Math.sin(phi);
        return pushVert(g, x + side * (a - slope * dz - .29 * dy), y + b + dy, z + d + dz);
      });
      const band = (outer, inner, color) => outer.forEach((p, i) => {
        const j = (i + 1) % outer.length;
        patch([p, outer[j], inner[j], inner[i]], typeof color === "string" ? color : color[i % color.length]);
      });
      const socket = oval(12, 9.34, 1.74, 16.64, 2.15, 2.52, .44);
      const iris = oval(12, 9.81, 1.74, 16.64, 1.73, 1.84, .44);
      const center = oval(12, 10.03, 1.74, 16.64, 1.13, 1.09, .44);
      band(socket, iris, "#261a11");
      band(iris, center, ["#b87b2c", "#e1a854", "#f1cf76", "#bd7a26"]);
      patch(center, "#f7b550");
      patch(oval(10, 10.11, 1.74, 16.73, 1.53, .48, .44), "#100f0c");
      patch(oval(6, 10.21, 2.39, 17.06, .28, .34, .44), "#fff7d8");
      const nostril = oval(8, 5.85, 1.31, 26.52, .74, .9, .48);
      const opening = oval(8, 6, 1.31, 26.52, .43, .54, .48);
      band(nostril, opening, "#be8442");
      patch(opening, ink);
      for (const [w,d] of [[7.55,21], [6.97,23], [6.5,25]]) patch(oval(4, w, -.19, d, .34, .39, .28), "#6f452a");
      parts.push(tube({ rings: 5, segments: 5, path: t => ({ x: x + side * 1.58 * t ** 4, y: y - .63 - .68 * t + .43 * t * t, z: z + 28 + 10 * t }),
        radius: t => .4 - .33 * t, colorFn: () => "#92283e" }));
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
