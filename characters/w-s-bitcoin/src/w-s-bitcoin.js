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
  const axeScale = 0.71;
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
    for (let i = 1; i < axe.verts.length; i += 3) if (axe.verts[i] < 0) axe.verts[i] /= axeScale;
    axe.weaponLength = (17 + 3 / axeScale) * u;
    return axe;
  };
  const cream = "#fff2d1", H = BL.heroBody;
  // Deepen the back of the fruit. The front surface still follows the face patches.
  const depth = 5.84, depthScale = 0.94, rearScale = 1.48;
  const centreShift = depth * (rearScale - 1) / 2;
  const apple = (u) => {
    const shell = geometry(), count = 32;
    const rows = [
      [-5.51, 0.92, 0.74, "#901124"], [-5.92, 2.71, 2.24, "#a61324"],
      [-5.57, 4.34, 3.48], [-4.67, 5.58, 4.46],
      [-3.28, 6.44, 5.14], [-1.68, 6.94, 5.53],
      [0, 7.24, 5.74], [1.65, 7.35, depth],
      [3, 7.12, 5.63], [4.26, 6.56, 5.16],
      [5.19, 5.67, 4.43], [5.72, 4.47, 3.53],
      [5.76, 3.24, 2.56, "#d92224"], [5.46, 1.96, 1.55, "#c21c26"],
      [4.89, 0.78, 0.62, "#9d1820"], [4.46, 0.35, 0.31, "#881322"]
    ];
    rows.forEach(([y, w, d], i) => {
      for (let j = 0; j < count; j++) {
        const a = j * Math.PI * 2 / count, x = Math.sin(a), z = Math.cos(a);
        const lobe = Math.cos(5 * a + 0.36), top = Math.max(0, y - 3) / 2.8;
        const r = 1 + lobe * (top * 0.027 + Math.max(0, -y - 3) * 0.009);
        const lift = top * (0.68 * x * x - 0.28 - 0.16 * lobe) + Math.max(0, -y - 4) * lobe * 0.09;
        // Ease the crown and bottom dimples back over the centre of the widest ring.
        const inset = Math.max(0, 1 - d / 4);
        const dz = z * d * r * (z < 0 ? rearScale : 1) - centreShift * inset;
        pushVert(shell, x * w * r, y + lift, dz);
      }
      if (!i) return;
      for (let j = 0; j < count; j++) {
        const a = count * i + j, b = count * i + (j + 1) % count;
        face(shell, [a - count, b - count, b, a], hexToRgb(rows[i - 1][3] || "#e2342d"));
      }
    });
    face(shell, Array.from({ length: count }, (_, j) => count - 1 - j), hexToRgb("#8e1222"));
    face(shell, Array.from({ length: count }, (_, j) => count * (rows.length - 1) + j), hexToRgb("#561d17"));
    const front = (x, y) => {
      let i = 3;
      while (rows[i][0] < y) i++;
      const a = rows[i - 1], b = rows[i], t = (y - a[0]) / (b[0] - a[0]);
      const w = a[1] + (b[1] - a[1]) * t;
      return (a[2] + (b[2] - a[2]) * t) * Math.sqrt(1 - x * x / (w * w));
    };
    const patch = (g, pts, lift, color, shine = 0) => H.poly(g, pts.map(([x, y]) => [x, y, front(x, y) + lift]), color, H.FRONT, shine);
    const stroke = (g, path, lift, color) => {
      let prev;
      for (const [x, y, w] of path) {
        const z = front(x, y) + lift;
        const row = [[x, y + w, z - 0.09], [x, y + w * 0.54, z + w * 0.72], [x, y - w * 0.33, z + w], [x, y - w, z - 0.08]];
        if (prev) for (let i = 0; i < 3; i++) H.poly(g, [prev[i], row[i], row[i + 1], prev[i + 1]], color, H.FRONT);
        prev = row;
      }
    };
    for (const s of [-1, 1]) {
      const half = (points, lift, tone) => stroke(shell, points.map(([x, y, w]) => [x * s, y, w]), lift, tone);
      half([[0.98, 2.02, 0.03], [1.14, 2.04, 0.26], [1.78, 2.12, 0.31], [2.6, 2.12, 0.29], [3.34, 1.98, 0.25], [4.05, 1.65, 0.16], [4.53, 1.21, 0.01]], 0.15, "#52251e");
      half([[0.08, -0.89, 0.03], [0.23, -0.87, 0.23], [0.59, -0.91, 0.28], [1.12, -1.09, 0.27], [1.56, -1.36, 0.21], [1.84, -1.72, 0.02]], 0.19, "#632c1c");
      half([[0, -1.26, 0.09], [0.51, -1.31, 0.11], [1.13, -1.48, 0.09], [1.58, -1.76, 0.01]], 0.17, "#48151b");
      half([[0, -1.58, 0.19], [0.55, -1.62, 0.17], [1.14, -1.69, 0.12], [1.56, -1.78, 0.01]], 0.14, "#f45239");
    }
    H.loft(shell, [[-0.54, 0.5, 0.37, 0.25, 0, 5.94], [-0.32, 0.93, 0.57, 0.38, 0, 6.07],
      [0.07, 0.87, 0.72, 0.39, 0, 6.09], [0.84, 0.52, 0.53, 0.28, 0, 5.96], [1.89, 0.33, 0.28, 0.13, 0, 5.68]],
      ["#bc1c22", "#e53223", "#f23c27", "#ec3021"]);
    patch(shell, [[-3.95, 3.68], [-3.77, 3.97], [-3.01, 4.3], [-2.72, 4.27], [-2.88, 4], [-3.69, 3.61]], 0.14, "#ffcfaa", 0.38);
    patch(shell, [[-4.26, 3.34], [-4.11, 3.52], [-3.97, 3.43], [-4.12, 3.27]], 0.13, "#ff986d");
    const stem = geometry();
    H.loft(stem, [[4.24, 0.28, 0.29, 0.14], [5.83, 0.34, 0.33, 0.18, 0.05, -0.08],
      [7.45, 0.63, 0.5, 0.31, -0.04, -0.18], [7.56, 0.55, 0.42, 0.21, -0.02, -0.18]], ["#334820", "#34582b", "#6e8839"]);
    let last;
    for (const [x, y, z, w] of [[0.1, 5.05, 0, 0.05], [1.19, 6.56, 0, 0.21], [2.11, 7.72, 0.08, 0.88], [3.38, 8.61, 0.24, 1.19], [4.91, 9.43, 0.5, 0.61], [6.42, 10.51, 0.58, 0.01]]) {
      const row = [-1, 0, 1].map(a => [x - 0.58 * w * a, y + w * a * 0.77, z - w * (a * 0.62 + Math.abs(a) * 0.26)]);
      if (last) for (let j = 0; j < 2; j++) H.both(stem, [last[j], last[j+1], row[j+1], row[j]], j ? "#65ad3b" : "#1c853d", j ? "#277341" : "#175535");
      last = row;
    }
    const crown = BL.models.moved(stem, 0, 0, -centreShift * 0.92);
    const eyes = (closed) => {
      const g = geometry();
      for (const s of [-1, 1]) {
        const shape = (pts, lift, tone, glow) => patch(g, pts.map(([x, y]) => [x * s, y]), lift, tone, glow);
        const lid = (points, lift, tone) => stroke(g, points.map(([x, y, w]) => [x * s, y, w]), lift, tone);
        if (closed) {
          lid([[1, 1.13, 0.01], [1.54, 0.87, 0.1], [2.4, 0.76, 0.11], [3.23, 0.82, 0.08], [3.82, 1, 0.01]], 0.1, "#671721");
          continue;
        }
        shape([[1.05, 1.61], [1.91, 1.61], [2.81, 1.45], [3.8, 0.99], [3.14, 0.71], [2.27, 0.64], [1.56, 0.81], [1.16, 1.12]], 0.15, "#fff9e6", 0.16);
        shape([[1.46, 1.61], [2.65, 1.52], [2.58, 1.08], [2.33, 0.83], [1.97, 0.77], [1.6, 0.91], [1.4, 1.21]], 0.23, "#4c3024");
        shape([[1.56, 1.58], [2.47, 1.52], [2.39, 1.15], [2.13, 0.95], [1.79, 0.98], [1.56, 1.21]], 0.28, "#19151a");
        shape([[1.65, 1.36], [1.86, 1.43], [1.91, 1.25], [1.72, 1.2]], 0.32, "#fffdf1", 0.75);
        lid([[0.97, 1.57, 0.02], [1.42, 1.62, 0.07], [2.31, 1.57, 0.07], [3.19, 1.33, 0.06], [3.93, 0.94, 0.02]], 0.29, "#871e1a");
      }
      const head = H.scaled(BL.models.moved(merge(shell, crown, g), 0, 1.85, 0), u);
      for (let i = 2; i < head.verts.length; i += 3) head.verts[i] *= depthScale;
      head.smooth = true;
      return head;
    };
    return { headOpen: eyes(false), headClosed: eyes(true) };
  };
  const stocking = (side, u) => {
    const g = geometry(), black = "#28252a", sole = "#17131c";
    H.loft(g, [[0.72, 1.01, 1, 0.56], [-2.82, 0.93, 0.98, 0.5], [-3.4, 0.92, 0.96, 0.52],
      [-3.86, 0.9, 0.94, 0.5], [-5.1, 0.86, 0.88, 0.51], [-6.28, 0.81, 0.81, 0.44]], cream);
    H.loft(g, [[-3.94, 0.9, 0.95, 0.48], [-4.04, 1.08, 1.1, 0.61], [-4.43, 1.09, 1.1, 0.61], [-4.54, 0.95, 0.96, 0.54]],
      ["#fff8e1", "#f9ebca", "#ccbb96"]);
    g.foot = g.faces.length;
    H.loft(g, [[-7, 1.74, 1.82, 0.73, 0, 0.37], [-6.64, 1.82, 1.86, 0.86, 0, 0.37], [-6.49, 1.78, 1.84, 0.85, 0, 0.37],
      [-5.69, 1.66, 1.69, 0.81, 0, 0.27], [-5.23, 1.34, 1.23, 0.66], [-5.02, 1.45, 1.28, 0.74], [-4.91, 1.37, 1.22, 0.67]],
      [sole, "#554440", black, "#343033", sole, "#51464a"]);
    g.toes = g.faces.length;
    H.loft(g, [[-6.99, 1.62, 1.3, 0.72, 0, 2.62], [-6.64, 1.82, 1.48, 0.79, 0, 2.69], [-6.48, 1.84, 1.46, 0.76, 0, 2.68],
      [-5.98, 1.81, 1.44, 0.79, 0, 2.69], [-5.51, 1.55, 1.22, 0.78, 0, 2.64], [-5.28, 1, 0.77, 0.51, 0, 2.54]],
      [sole, "#574644", black, "#342f34", "#443f42"]);
    H.poly(g, [[-0.86, -5.44, 3.22], [-0.19, -5.34, 3.26], [-0.04, -5.39, 3.48], [-0.82, -5.49, 3.47]], "#a1968a", [0, 1, 1]);
    for (let i = 0; i < g.verts.length; i += 3) {
      const x = g.verts[i], z = g.verts[i + 2], angle = side * 0.17 * Math.max(0, Math.min(1, -g.verts[i + 1] - 4.48));
      g.verts[i] = x * Math.cos(angle) + z * Math.sin(angle);
      g.verts[i + 2] = (z * Math.cos(angle) - x * Math.sin(angle)) * (angle ? 0.78 : 1);
    }
    return H.scaled(g, u);
  };
  const buildApple = (k) => {
    const { parts, u } = k, body = BL.bodyFrameV2.build(k);
    const limb = (rows, colors) => H.scaled(H.loft(geometry(), rows.map(([y, r, z]) => [y, r, r, 0.53 * r, 0, z]), colors), u);
    body.torso = limb([[0.36, 1.73, 0], [2.52, 3.72, 0], [5.25, 4.93, 0], [7.4, 4.55, 0], [9, 2.4, 0]], "#c82222");
    body.arm = body.armL = limb([[0.84, 0.46, -2.25], [0.58, 0.8, -2.17], [-0.12, 0.99, -2.04], [-2.41, 0.88, -1.48],
      [-4.88, 0.86, -0.9], [-5.55, 0.48, -0.95]], cream);
    const wrist = -body.elbow.length / u + 1.45;
    body.forearm = body.forearmL = limb([[0.67, 0.47, 0], [0.17, 0.84, 0], [-0.6, 0.89, 0], [wrist + 0.55, 0.74, 0],
      [wrist + 0.42, 1.17, 0], [wrist + 0.09, 1.27, 0], [wrist - 0.22, 1.12, 0], [wrist - 0.43, 0.92, 0]],
      [cream, cream, cream, "#cabc9e", "#fff8dc", "#ecdeb9", cream]);
    const glove = 1.08, armScale = 0.885;
    for (const hand of [body.handL, body.handR]) H.scaled(hand, glove * body.armScale / armScale);
    body.armScale = armScale;
    body.elbow.walk = 0.94;
    body.elbow.run = 1.39;
    body.fist.palm *= glove;
    body.fist.span *= glove;
    for (let i = 0; i < body.fist.tip.length; i++) body.fist.tip[i] *= glove;
    body.armX = 7.4 * u;
    // Keep the leg pivots where seated knees clear the edge. Move the face and both
    // arms together so the fruit's front and back are equidistant from the hips.
    const hips = 0.68 * u, faceZ = hips + centreShift * depthScale * u;
    parts.armR.position.z = parts.armL.position.z = faceZ + 2.42 * u;
    body.armDrop = 1.45 * u;
    body.back = (depth * rearScale * depthScale + 0.05) * u - faceZ;
    body.legX = 1.57 * u;
    const stride = 0.665;
    k.u = stride * u;
    body.leg = stocking(-1, k.u);
    body.legL = stocking(1, k.u);
    body.legExtra = 8 * stride - k.legH / u;
    parts.legL.position.z = parts.legR.position.z = hips;
    parts.head.position.y = 3.23 * u;
    parts.head.position.z = faceZ;
    return { ...body, ...apple(u) };
  };
  const python = (ride) => {
    const path = ride ? [[35, 18, -23], [42, 43, -17], [34, 61, -9], [17, 69, 18], [-13, 72, 27], [-33, 69, 8],
      [-28, 70, -22], [-3, 70, -31], [23, 72, -24], [31, 78, -6], [17, 84, 14], [-17, 86, 24]] :
      [[12, 1, -108], [20, 3, -94], [10, 5, -80], [-21, 8, -71], [-33, 9, -46], [-4, 9, -26],
      [32, 9, -14], [31, 9, 13], [3, 9, 26], [-23, 10, 28], [-23, 38, 43], [-12, 46, 60]];
    const g = geometry(), points = [], [x, y, z] = path[11], parts = [g], sides = 16;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) {
      const t = j / 7;
      points.push(path[i].map((v, k) => v + ((path[Math.max(0, i - 1)][k] - v) * (1 - t) ** 2 +
        (path[Math.min(11, i + 1)][k] - v) * t * t) / 2));
    }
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
    look: { frame: 2, skin: cream, height: 0.96, stoneAxe: true, hairless: true },
    dress: {
      extras(k) {
        const pet = k.parts.dog = BL.scene.createNode({ geometry: python(false), position: { x: 1, y: -k.legH, z: 0 } });
        pet.skins = { neck: python(true) };
        BL.scene.addChild(k.root, pet);
      },
      model: buildApple,
      club: (k) => ({ default: stoneAxeGeometry(k.h * axeScale, BL.models.STYLE === "R"), rest: { x: 0, y: Math.PI / 2, z: 0.24 }, carry: { x: 0, y: Math.PI / 2, z: 0.95 } })
    }
  });
})();
