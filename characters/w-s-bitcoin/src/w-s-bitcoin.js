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
  const hand = (side, skin, u) => {
    const g = geometry(), tone = hexToRgb(skin), fold = hexToRgb("#ba633b"), nail = hexToRgb("#eab080");
    const vertex = (x, y, z) => pushVert(g, side * x, y, z);
    const panel = (indices, color = tone) => face(g, side > 0 ? indices : indices.reverse(), color);
    const curl = [
      [1.83, -1.12, 1.17, 0, 0.4], [1.13, -1.09, 1.22, 0, 0.37],
      [0.54, -1.16, 1.38, 0, 0.3], [-0.04, -1.3, 1.51, 0.02, 0.24],
      [-0.56, -1.45, 1.56, 0.06, 0.2], [-0.84, -1.41, 1.56, 0.11, 0.18],
      [-1.13, -1.11, 1.55, 0.14, 0.17], [-1.48, -0.3, 1.53, 0.16, 0.16],
      [-1.55, 0.12, 1.51, 0.17, 0.16], [-1.41, 0.45, 1.49, 0.17, 0.16],
      [-0.96, 0.82, 1.46, 0.18, 0.16], [-0.73, 0.86, 1.44, 0.17, 0.16],
      [-0.54, 0.8, 1.43, 0.16, 0.15], [-0.31, 0.72, 1.42, 0.13, 0.14],
      [-0.12, 0.56, 1.41, 0.08, 0.13], [0.01, 0.44, 1.42, 0.03, 0.12],
      [0.21, 0.57, 1.44, 0, 0.15], [0.53, 0.81, 1.42, 0, 0.23],
      [0.94, 0.99, 1.3, 0, 0.28], [1.36, 1.1, 1.18, 0, 0.38], [1.83, 1.12, 1.17, 0, 0.4]
    ];
    const thumb = [
      [[-0.09, -0.78, 0.79], [0.18, -0.76, 0.79], [0.68, -0.65, 0.73], [1.25, -0.62, 0.73], [1.47, -0.55, 0.46]],
      [[-0.1, -0.69, 0.95], [0.14, -0.7, 1.04], [0.71, -0.57, 1.06], [1.31, -0.53, 1.02], [1.62, -0.44, 0.58]],
      [[-0.14, -0.57, 1.05], [0.09, -0.56, 1.15], [0.63, -0.43, 1.15], [1.34, -0.37, 1.14], [1.78, -0.23, 0.66]],
      [[-0.15, -0.23, 1.02], [-0.01, -0.17, 1.15], [0.53, -0.04, 1.15], [1.31, 0.08, 1.15], [1.84, 0.08, 0.67]],
      [[-0.11, -0.08, 0.81], [-0.01, 0, 1.02], [0.53, 0.13, 1.02], [1.28, 0.24, 1.07], [1.8, 0.39, 0.66]],
      [[-0.08, 0.09, 0.6], [0.08, 0.14, 0.58], [0.57, 0.24, 0.74], [1.21, 0.41, 1.06], [1.72, 0.6, 0.65]],
      [[0.05, 0.45, 0.78], [0.3, 0.47, 0.84], [0.63, 0.52, 0.98], [1.12, 0.68, 1.08], [1.49, 0.84, 0.69]]
    ];
    const across = [-1, -0.86, -0.43, -0.34, -0.25, 0.23, 0.32, 0.41, 0.85, 1];
    const rows = curl.map(([y, z, w, groove, cut], i) => across.map((x, j) => {
      if (i >= 11 && i < 11 + thumb.length && j >= 5) return vertex(...thumb[i - 11][j - 5]);
      const inset = Math.abs(x) === 1 ? cut : j === 3 || j === 6 ? groove : 0;
      const lift = x < -0.34 ? 0.17 : x > 0.32 ? 0.06 : 0;
      const rise = Math.max(0, -y) * lift * 0.65;
      const dy = Math.min(0, y), r = Math.hypot(dy, z);
      const arch = Math.abs(x) * groove * 0.48;
      return vertex(w * x, y + rise - inset * dy / r, z - (inset + arch) * z / r);
    }));
    const last = rows.length - 1;
    for (let i = 0; i < last; i++) {
      const a = rows[i], b = rows[i + 1];
      for (let j = 0; j < 9; j++) {
        if (i === 13 && j === 6) continue;
        const crease = i >= 5 && (i < 15 && (j === 2 || j === 3) || i < 11 && (j === 5 || j === 6));
        panel([a[j], a[j + 1], b[j + 1], b[j]], crease ? fold : tone);
      }
    }
    for (let i = 0; i < 9; i++) panel([rows[0][i], rows[last][i], rows[last][i + 1], rows[0][i + 1]]);
    const bed = [rows[13][6], rows[13][7], rows[14][7], rows[14][6]];
    const inset = [[0.2, 0.08], [0.78, 0.08], [0.91, 0.24], [0.91, 0.76],
      [0.78, 0.92], [0.2, 0.92], [0.07, 0.76], [0.07, 0.24]]
      .map(([x, y]) => vertex(0.09 + 0.54 * x - 0.1 * y, -0.56 + 0.13 * x + 0.39 * y, 1.15));
    for (let i = 0; i < 4; i++) {
      panel([bed[i], bed[(i + 1) % 4], inset[i * 2 + 1], inset[i * 2]]);
      panel([bed[i], inset[i * 2], inset[(i * 2 + 7) % 8]]);
    }
    panel(inset, nail);
    const sides = [[0, 1, 21, 20], [20, 21, 19], [1, 2, 22, 21], [21, 22, 18, 19],
      [2, 3, 23, 22], [22, 17, 18], [22, 16, 17], [22, 23, 15, 16], [23, 14, 15],
      [3, 4, 24, 23], [23, 24, 13, 14], [24, 12, 13], [24, 25, 11, 12],
      [4, 5, 25, 24], [5, 6, 25], [6, 7, 8, 9], [6, 9, 10, 25], [25, 10, 11]];
    for (const j of [0, 9]) {
      const rim = rows.map((row) => row[j]);
      const pad = j ? [[1.24, 1.17, 0.07], [1.5, 0.69, 0.15], [1.64, 0.15, 0.13], [1.59, -0.27, 0.12], [1.49, -0.59, -0.14]]
        : [[-1.21, 1.19, 0.04], [-1.39, 0.62, 0.03], [-1.5, 0.08, -0.1], [-1.52, -0.34, -0.19], [-1.53, -0.56, -0.24]];
      for (const point of pad) rim.push(vertex(...point));
      for (const indices of sides) {
        const patch = indices.map((i) => rim[i]);
        panel(j ? patch.reverse() : patch);
      }
    }
    return BL.heroBody.scaled(g, u);
  };
  const gold = "#ef9f24", sun = "#ffda69", bronze = "#9a4918", ink = "#241419";
  const jade = "#108c8a", deep = "#103d49", hide = "#58301d", ivory = "#ffe3ae";
  const wrap = (g, y, width, depth, h) => {
    const band = (t, r) => [y - h * t, width * r, depth * r, width * r * 0.44];
    BL.heroBody.loft(g, [band(0, 0.99), band(0.08, 1.05), band(0.19, 1.02),
      band(0.42, 0.97), band(0.51, 0.95), band(0.77, 0.91), band(0.91, 0.96), band(1, 0.89)],
      [sun, gold, deep, jade, deep, gold, bronze]);
  };
  const fitted = (g, u, x, y, z) => {
    const v = g.verts;
    for (let i = 0; i < v.length; i += 3) {
      v[i] *= x * u;
      v[i + 1] *= y * u;
      v[i + 2] *= z * u;
    }
    return g;
  };
  const arms = (body, skin, u) => {
    const H = BL.heroBody, upper = geometry(), covered = geometry(), lower = geometry(), lean = Math.tan(0.2);
    const cap = (y, width, depth, cut, z) => [y, width, depth, cut, 0, z, null, lean];
    const bicep = [
      [-1.97, 1.94, 1.96, 0.88, 0, -0.39, null, 0.12], [-2.12, 1.94, 1.95, 0.87, 0, -0.41, null, 0.12],
      [-2.31, 1.92, 1.94, 0.86, 0, -0.43, null, 0.12], [-2.46, 1.89, 1.92, 0.86, 0, -0.45, null, 0.12],
      [-2.99, 1.87, 2.07, 0.92, 0, -0.48, [0.74, 0.93], 0.08],
      [-3.59, 1.78, 2.02, 0.88, 0, -0.59, [0.69, 0.94]],
      [-4.19, 1.57, 1.77, 0.77, 0, -0.79], [-4.79, 1.43, 1.52, 0.63, 0, -0.96],
      [-5.37, 1.21, 1.22, 0.53, 0, -1.09], [-5.83, 0.74, 0.79, 0.36, 0, -1.16]];
    const tones = ["#d27a47", deep, jade, deep, skin, skin, skin, "#d17a46", skin];
    H.loft(upper, [cap(0.72, 0.94, 1.12, 0.44, 0.09), cap(0.42, 1.68, 1.86, 0.72, 0.04),
      cap(-0.44, 2.2, 2.32, 0.92, -0.08), cap(-1.29, 2.15, 2.21, 0.96, -0.21), ...bicep],
      [skin, skin, skin, ...tones]);
    const tucked = bicep.map(([y, w, d, cut, x, z, back, tilt]) => {
      const inset = Math.max(0, y + 3.92) * 0.15;
      return [y, w, d - inset, cut, x, z - inset, back, tilt];
    });
    H.loft(covered, [cap(0.22, 1.06, 1.02, 0.51, -0.32), cap(-0.62, 1.57, 1.38, 0.69, -0.38),
      cap(-1.35, 1.85, 1.56, 0.8, -0.57), ...tucked], [skin, skin, ...tones]);
    const mark = (x, t) => [x, -0.44 - 0.85 * t - (2.32 - 0.11 * t) * lean, 2.26 - 0.24 * t];
    for (let i = 0; i < 3; i++) {
      const x = -1.23 + i * 0.55;
      H.poly(upper, [mark(x, 0.06), mark(x + 0.29, 0.09), mark(x + 0.86, 0.96)], ivory, H.FRONT);
    }
    const wristY = 1.52 - body.elbow.length / u;
    H.loft(lower, [[1.09, 0.9, 0.96, 0.42, 0, -0.12], [0.51, 1.44, 1.49, 0.62, 0, -0.13],
      [-0.11, 1.61, 1.66, 0.71, 0, -0.08], [-0.89, 1.74, 1.78, 0.81, 0, 0.03],
      [-1.53, 1.69, 1.78, 0.77, 0, 0.05], [-2.32, 1.55, 1.61, 0.69], [wristY, 1.24, 1.29, 0.45]], skin);
    wrap(lower, -2.22, 1.72, 1.81, 2.24);
    for (const side of [-1, 1]) {
      const inlay = (y, z) => [side * (1.74 + 0.15 * (y + 2.69)), y, z];
      const diamond = (r) => [inlay(-3.29 + r, 0), inlay(-3.29, r), inlay(-3.29 - r, 0), inlay(-3.29, -r)];
      H.slab(lower, diamond(0.68), [side, 0, 0], 0.1, 0.86, gold, bronze);
      H.poly(lower, diamond(0.36).map(([x, y, z]) => [x + 0.13 * side, y, z]), jade, [side, 0, 0]);
    }
    body.elbow.deltoid = 0.44 * u;
    body.elbow.relaxed = 0.44;
    body.arm = fitted(upper, u, 0.88, 1, 0.89);
    body.armL = fitted(covered, u, 0.88, 1, 0.89);
    body.forearm = body.forearmL = fitted(lower, u, 0.78, 1, 0.8);
    body.handL = hand(1, skin, u);
    body.handR = hand(-1, skin, u);
  };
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
  const mantle = (g) => {
    const H = BL.heroBody, cx = 5.12;
    H.loft(g, [[6.84, 2.72, 2.51, 1.45, cx], [8.43, 2.72, 2.57, 1.46, cx],
      [9.37, 1.78, 1.63, 0.99, cx - 0.14], [9.73, 1.04, 0.9, 0.49, cx - 0.33]], [hide, "#915132", "#e7b46f"]);
    for (let layer = 0; layer < 2; layer++) {
      const count = layer ? 13 : 16, r = layer ? 1.56 : 2.47;
      for (let i = 0; i < count; i++) {
        const a = (i + 0.45 * layer) * 2 * Math.PI / count, x = Math.sin(a), z = Math.cos(a);
        const p = (d, y, w) => [cx + d * x + w * z, y, d * z - w * x];
        const y = layer ? 9.59 : 8.66, reach = layer ? 3.12 : 3.28, l = 2.21 + (i * 7 % 5) * 0.18;
        const peak = p(reach, y - 1.04, 0), tip = p(reach - 0.1 + 0.29 * x, y - l, 0.35);
        const root = p(r, y, 0), c = (layer ? [ivory, "#f0c57f", "#e7b46f"] : ["#8c4828", "#bc733e", "#a6562a"])[i % 3];
        for (const s of [-1, 1]) {
          const edge = p(reach - 0.46, y - 0.89, s * 0.81);
          H.poly(g, [root, p(r, y - 0.22, s * 0.64), edge, peak], c, [x, 1, z]);
          H.poly(g, [peak, edge, tip], s === 1 ? c : H.shade(c, 0.77), [x, 0, z]);
        }
      }
    }
  };
  const sash = (g) => {
    const path = [[-2.24, 1.86, 2.05, 2.05], [-1.52, 2.85, 2.32, 2.32], [-0.38, 4.08, 2.51, 2.52],
      [0.62, 5.16, 2.69, 2.75], [1.11, 5.69, 2.99, 2.87], [1.48, 6.08, 3.08, 3], [2.26, 6.91, 3.12, 3.06],
      [2.97, 7.69, 3.13, 3.13, 0.16], [3.49, 8.53, 2.88, 2.88, 0.22], [3.76, 9.27, 2.07, 2.07, 0.18],
      [3.86, 9.74, 1.04, 1.04, 0.08]];
    const half = (way) => path.map(([x, y, front, back, slope = 0]) => [x, y, way > 0 ? front : -back, slope * way]);
    const route = [...half(1), [3.88, 9.89, 0, 0], ...half(-1).reverse()];
    const section = [[-1, -0.17], [-1, -0.045], [-0.8, 0], [0.8, 0], [1, -0.045], [1, -0.17]];
    const rows = route.map(([x, y, z, slope], i) => {
      const a = route[i - 1] || route[i], b = route[i + 1] || route[i];
      const dy = b[1] - a[1], dz = b[2] - a[2], length = Math.hypot(dy, dz);
      const width = y < 7 ? 0.78 : y < 8 ? 0.7 : 0.61;
      return section.map(([w, d]) => pushVert(g, x + w * width, y - d * dz / length, z + slope * w + d * dy / length));
    });
    const colors = [ink, "#bd7137", hide, "#bd7137", ink, ink].map((c) => hexToRgb(c));
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < section.length; j++) {
      const a = rows[i - 1], b = rows[i], k = (j + 1) % section.length;
      face(g, [a[j], a[k], b[k], b[j]], colors[j]);
    }
  };
  const trunk = (g, skin) => {
    const color = hexToRgb(skin);
    const backProfile = [
      [-0.28, 3.38, 1.98, 0.86, 1.98, [0.31, -0.28, 1.98], [1.24, -0.28, 1.98], [2.52, -0.28, 1.98]],
      [1.48, 3.24, 2.05, 0.85, 2.05, [0.27, 1.48, 2.05], [0.89, 1.48, 2.05], [2.39, 1.48, 2.05]],
      [2.64, 3.07, 1.93, 0.84, 1.91, [0.24, 2.45, 2.07], [0.79, 2.69, 2.22], [2.19, 2.83, 1.96]],
      [3.85, 3.37, 2.01, 0.98, 1.98, [0.23, 3.64, 2.22], [0.76, 3.8, 2.37], [2.31, 4.16, 2.11]],
      [5.12, 4.18, 2.26, 1.14, 2.19, [0.29, 4.81, 2.45], [0.99, 5.05, 2.58], [2.94, 5.33, 2.45]],
      [6.37, 4.93, 2.45, 1.39, 2.33, [0.38, 5.87, 2.59], [1.35, 6.02, 2.83], [3.29, 6.47, 2.87]],
      [7.55, 5.08, 2.36, 1.34, 2.41, [0.37, 7.21, 2.68], [1.42, 7.5, 2.78], [3.41, 7.42, 2.75]],
      [8.56, 5.19, 2.04, 1.28, 2.13, [0.42, 8.46, 2.3], [1.43, 8.52, 2.37], [3.58, 8.31, 2.16]],
      [9.13, 3.26, 1.79, 0.92, 1.87, [0.36, 9.14, 1.95], [1.34, 9.09, 1.94], [2.43, 9.03, 1.69]],
      [9.82, 1.85, 1.57, 0.71, 1.57, [0.23, 9.82, 1.57], [0.73, 9.82, 1.57], [1.14, 9.82, 1.57]]
    ];
    const frontProfile = [
      [0, -0.28, 1.98, [0.28, -0.28, 1.98], [1.47, -0.28, 1.98], [2.52, -0.28, 1.98]],
      [1, 1.48, 2.05, [0.26, 1.48, 2.05], [1.47, 1.48, 2.05], [2.39, 1.48, 2.05]],
      [2, 2.36, 2.02, [0.25, 2.39, 2.06], [1.62, 2.43, 2.03], [2.28, 2.64, 1.91]],
      [2, 2.69, 2.05, [0.22, 2.55, 2.17], [1.53, 2.59, 2.13], [2.35, 2.84, 1.96]],
      [2, 3.22, 2.1, [0.24, 3.28, 2.23], [1.79, 3.28, 2.18], [2.47, 3.46, 1.98]],
      [3, 3.42, 2.13, [0.28, 3.42, 2.17], [1.74, 3.42, 2.12], [2.5, 3.62, 1.99]],
      [3, 3.65, 2.15, [0.25, 3.55, 2.28], [1.78, 3.58, 2.22], [2.55, 3.82, 2.03]],
      [3, 4.27, 2.21, [0.26, 4.29, 2.36], [2.04, 4.27, 2.3], [2.83, 4.52, 2.11]],
      [3, 4.44, 2.25, [0.3, 4.44, 2.31], [2.01, 4.43, 2.24], [2.88, 4.63, 2.12]],
      [4, 4.66, 2.26, [0.27, 4.59, 2.43], [1.99, 4.59, 2.35], [2.94, 4.82, 2.16]],
      [4, 5.27, 2.36, [0.29, 5.32, 2.53], [2.23, 5.25, 2.44], [3.15, 5.23, 2.19]],
      [4, 5.6, 2.43, [0.32, 5.46, 2.47], [2.57, 5.42, 2.37], [3.52, 5.62, 2.25]],
      [5, 5.98, 2.66, [0.37, 5.69, 2.88], [2.76, 5.68, 2.78], [3.97, 6.06, 2.34]],
      [5, 6.57, 2.72, [0.27, 6.47, 3.03], [3.14, 6.36, 2.91], [4.21, 6.64, 2.29]],
      [6, 7.44, 2.58, [0.35, 7.47, 2.91], [3.39, 7.64, 2.73], [4.36, 7.63, 2.07]],
      [7, 8.18, 2.26, [0.55, 8.11, 2.41], [3.21, 8.29, 2.22], [4.17, 8.37, 1.81]],
      [8, 9.13, 1.79, [0.46, 9.13, 1.81], [1.76, 9.08, 1.77], [2.46, 9.05, 1.49]],
      [9, 9.82, 1.57, [0.26, 9.82, 1.57], [0.77, 9.82, 1.57], [1.14, 9.82, 1.57]]
    ];
    for (const side of [-1, 1]) {
      const vertex = (x, y, z) => pushVert(g, side * x, y, z);
      const rear = (x, y, depth) => vertex(x, y, -depth);
      const panel = (indices) => face(g, side > 0 ? indices : indices.reverse(), color);
      const back = backProfile.map(([y, w, d, cut, spine, inner, ridge, outer]) => [
        rear(0, y, spine), rear(...inner), rear(...ridge), rear(...outer), rear(w, y, d - cut), vertex(w, y, d - cut)
      ]);
      const chest = frontProfile.map(([flank, y, depth, inner, ridge, outer]) => [
        back[flank][5], vertex(...outer), vertex(...ridge), vertex(...inner), vertex(0, y, depth)
      ]);
      for (const surface of [back, chest]) {
        for (let i = 1; i < surface.length; i++) {
          const a = surface[i - 1], b = surface[i];
          for (let j = 1; j < a.length; j++) {
            if (a[j - 1] === b[j - 1]) panel([a[j - 1], b[j], a[j]]);
            else panel([a[j - 1], b[j - 1], b[j], a[j]]);
          }
        }
      }
      panel([...chest[0], ...back[0].slice(0, 5)]);
      panel([...chest[chest.length - 1], ...back[back.length - 1].slice(0, 5)].reverse());
    }
  };
  const torso = (skin, u) => {
    const H = BL.heroBody, g = geometry(), F = H.FRONT;
    trunk(g, skin);
    for (const side of [-1, 1]) {
      const p = (x, y, z) => [x * side, y, z];
      H.poly(g, H.rect(-0.18, 0.18, -0.12, 0.12, 0, 0.045).map(([x, y]) =>
        p(2.17 + x, 6.17 + y, 2.927 - 0.04 * x + 0.19 * y)), "#9c452e", F);
    }
    sash(g);
    mantle(g);
    const waist = g.verts.length;
    for (let i = 0; i < waist; i += 3) {
      const t = Math.max(0, Math.min(1, (g.verts[i + 1] - 3.9) / 2.6));
      g.verts[i] *= 1 - 0.085 * t;
      g.verts[i + 2] *= 1 - 0.1 * t;
    }
    H.fur(g, [0.82, 3.71, 2.3, 0.86], [[3.22, "#67331f", "#48221a", 0.14], [2.56, "#ce8746", "#96562f", 0.28]], 1.39, 4);
    H.loft(g, [[0.52, 3.75, 2.43, 0.77], [0.73, 3.76, 2.44, 0.77], [1.7, 3.49, 2.38, 0.78],
      [1.89, 3.42, 2.34, 0.79]], [bronze, ink, gold]);
    for (const side of [-1, 1]) {
      for (const x of [1.78, 2.54]) H.poly(g, H.rect(x * side - 0.13, x * side + 0.13, 1.09, 1.38, 2.45, 0.06), gold, F);
      const row = (x, y, z) => [side * x, y < 0 ? 1.07 * y : y, z];
      const cloth = [row(0, 0.68, 2.64), row(1.59, 0.68, 2.61), row(1.22, -1.81, 2.7), row(0, -3.16, 2.91)];
      H.both(g, side > 0 ? cloth.reverse() : cloth, side > 0 ? deep : "#16535a", ink);
      for (const y of [-1.29, -1.76]) H.poly(g, [row(0, y - 1.03, 2.97), row(1.18, y + 0.18, 2.76), row(1.17, y + 0.42, 2.76), row(0, y - 0.75, 2.97)], y < -1.4 ? gold : jade, F);
    }
    coin(g);
    for (let i = waist + 1; i < g.verts.length; i += 3) g.verts[i] += 0.24;
    return fitted(g, u, 0.95, 0.95, 0.96);
  };
  const leg = (side, skin, u) => {
    const H = BL.heroBody, g = geometry();
    H.loft(g, [[0.45, 1.83, 1.91, 0.66], [-0.89, 1.95, 2.04, 0.69],
      [-1.77, 1.88, 1.94, 0.63, 0.06 * side, 0.13, [0.76, 0.63]], [-2.47, 1.66, 1.69, 0.65, -0.06 * side, 0.22, [0.81, 0.61]],
      [-2.82, 1.43, 1.5, 0.62, 0, 0.24, [0.72, 0.61]], [-3.03, 1.36, 1.54, 0.73, 0, 0.36],
      [-3.4, 1.34, 1.51, 0.75, 0, 0.33], [-3.68, 1.27, 1.34, 0.64, 0, 0.16],
      [-3.86, 1.39, 1.41, 0.64, 0, 0.04], [-4.33, 1.54, 1.57, 0.64, -0.05 * side, -0.11],
      [-4.77, 1.47, 1.52, 0.6, -0.05 * side, -0.14], [-5.34, 1.16, 1.29, 0.5, 0, -0.16],
      [-6.34, 1.02, 1.09, 0.4, 0, -0.14]], skin);
    wrap(g, -5.03, 1.43, 1.64, 1.1);
    H.loft(g, [[-7, 1.44, 1.97, 0.38, 0, 0.36, [0.64, 1.35]],
      [-6.5, 1.49, 2.02, 0.46, 0, 0.36, [0.65, 1.38]], [-6.23, 1.34, 1.76, 0.52, 0, 0.23],
      [-5.76, 1, 1.16, 0.45, 0, -0.14]], skin);
    for (const [x, width, end, rise] of [[-0.99, 0.48, 3.36, 0.77], [-0.14, 0.36, 3.28, 0.67], [0.55, 0.32, 3.05, 0.61], [1.16, 0.28, 2.72, 0.53]]) {
      const z = (1.65 + end) / 2, depth = end - z;
      H.loft(g, [[-6.98, width, depth - 0.06, 0.14, side * x, z], [-6.77, width, depth, 0.16, side * x, z],
        [-7 + rise, width * 0.78, depth - 0.12, 0.13, side * x, z - 0.05]], skin);
    }
    return fitted(g, u, 0.9, 1, 0.93);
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
    look: { height: 1.22, portrait: { min: [-1, -2, 0], max: [7, 7, 8] }, stoneAxe: true, hairless: true },
    dress: {
      extras(k) {
        const pet = k.parts.dog = BL.scene.createNode({ geometry: python(false), position: { x: 1, y: -k.legH, z: 0 } });
        pet.skins = { neck: python(true) };
        BL.scene.addChild(k.root, pet);
      },
      model(k) {
        const u = k.u, skin = "#da854e", body = BL.heroBody.build(k, { skin });
        arms(body, skin, u);
        body.armX = 4.75 * u;
        body.armScale = 0.925;
        body.armDrop = 0.42 * u;
        body.fist.palm *= body.armScale;
        body.fist.span *= body.armScale;
        for (let i = 0; i < body.fist.tip.length; i++) body.fist.tip[i] *= body.armScale;
        body.back = 2.19 * u;
        body.legX = 1.79 * u;
        k.parts.head.position.y = 8.61 * u;
        body.torso = torso(skin, u);
        body.leg = leg(-1, skin, u);
        body.legL = leg(1, skin, u);
        return { ...body, ...appleHead(0.87 * u) };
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
