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
  const axeScale = 0.71, shaft = 0.54;
  const stoneAxeGeometry = (h, slim = false) => {
    const u = h / 16, pieces = [], thin = slim ? 0.75 : 1, head = slim ? 0.9 : 1, seat = 12.7;
    const flare = t => Math.max(0, Math.min(1, (t - 0.34) / 0.25));
    const wood = "#4a2b16", woodShade = "#2f1a0d", woodLight = "#68401f";
    const stone = "#68635a";
    const stoneChip = "#918a7c";
    const profile = (points) => points.map(([x, y]) => [x * 0.84 * head * u, (seat + (y - seat) * head) * u]);
    pieces.push(
      tube({
        rings: 12, segments: 8,
        // Keep the portion through the palm straight and centred on the
        // wrist axis. Ease back to the original flared haft above the glove.
        path: (t) => {
          const bend = flare(t);
          return { x: Math.sin(t * Math.PI) * (slim ? 0.15 : 0.7) * u * bend,
            y: (-3 + t * 16.6) * u, z: Math.sin(t * Math.PI * 2) * 0.08 * u * bend };
        },
        radius: (t) => {
          const mix = flare(t);
          return ((1 - mix) * shaft / axeScale + mix * (1.08 + 0.16 * Math.cos(t * Math.PI * 2) + 0.16 * t) * thin) * u;
        },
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
      const sides = 14, step = Math.PI * 2 / sides;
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
    return settle(axe);
  };
  // Positions to an eighth of a millimetre, and no empty glow channel: both only cost download.
  const settle = (g, glows = false) => {
    for (let i = 0; i < g.verts.length; i++) g.verts[i] = Math.round(g.verts[i] * 8192) / 8192;
    if (!glows) for (const f of g.faces) delete f.emissive;
    return g;
  };
  const cream = "#fff2d1", linen = "#aaa99d", H = BL.heroBody;
  const depth = 5.84, depthScale = 0.94, centreShift = 0.2;
  const around = 84, bands = [8, 12, 8, 6, 8];
  // The outline's rings the peel is built from: enough to follow its curve. The features sit on the same rings.
  const rings = [0, 2, 4, 6, 8, 10, 12, 15, 17, 19, 20, 21, 22, 23, 24, 25, 27, 29, 30, 32, 34, 36, 38, 40, 42];
  const apple = (u, headNode) => {
    const shell = geometry(), features = geometry(), rim = [];
    // Each control point gives the front outline (height, half-width)
    // followed by the side profile (height, depth), from base to stem.
    const sweep = (a, b, c, end, steps) => {
      for (let i = rim.length ? 1 : 0; i <= steps; i++) {
        const t = i / steps, v = 1 - t;
        rim.push(a.map((p, j) => v ** 3 * p + 3 * v * t * (v * b[j] + t * c[j]) + t ** 3 * end[j]));
      }
    };
    const base = [-5.065, 0, -5.065, 0], hip = [-3.66, 5.16, -3.66, 4.1];
    const belly = [1.87, 7.25, 1.87, 5.91], shoulder = [5.14, 6.17, 4.24, 4.71];
    const peak = [6.13, 3.66, 5.04, 2.35];
    sweep(base, [-5.065, 2.43, -5.065, 1.78], [-4.59, 4.09, -4.59, 3.17], hip, bands[0]);
    sweep(hip, [-2.55, 6.45, -2.55, 5.21], [0.41, 7.25, 0.41, 6.22], belly, bands[1]);
    sweep(belly, [3.24, 7.25, 3.24, 5.62], [4.35, 6.88, 3.68, 5.29], shoulder, bands[2]);
    sweep(shoulder, [5.84, 5.54, 4.84, 4.09], [6.13, 4.66, 5.04, 3.33], peak, bands[3]);
    sweep(peak, [6.13, 2.2, 5.04, 1.36], [5.5, 0.9, 4.91, 0.57], [4.74, 0, 4.74, 0], bands[4]);

    const rx = 7.25, ry = 5.69, ox = 0.14, oy = 0.43, radius = depth + centreShift;
    // Red blush and darker streaks belong to the peel.
    // All pigment is lit by the scene. No painted reflections or emission.
    let seed = 0x165be2;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const skin = (x, y, z) => {
      const a = Math.atan2(x - ox, z + centreShift);
      const grain = 0.6 * Math.sin(17 * a + 0.6 * Math.sin(1.7 * y) + Math.sin(3 * a))
        + 0.4 * Math.sin(39 * a - 0.8 * y) + 0.45 * (rand() - 0.5);
      const blush = 0.55 * Math.cos(4 * a + 0.35 * y) + 0.45 * Math.sin(8 * a - 0.45 * y);
      return [Math.round(191 + 9 * blush + 5 * grain), Math.round(33 + 6 * blush + 3 * grain),
        Math.round(32 - 4 * blush + 2 * grain)];
    };
    // Wrap each pair of outlines in one continuous ring, with the same
    // shoulder curve front and back. Dip the crown only towards the stem.
    let previous;
    for (let j = 0; j < rings.length; j++) {
      const [y, width, profileY, reach] = rim[rings[j]], row = [];
      const centre = ox + 0.17 * Math.max(0, y - 3.5) / 2.63;
      const skew = 0.08 * Math.max(0, (y - 3.3) / 2.83) ** 2 * Math.min(1, width / 2);
      for (let i = 0; i < around; i++) {
        const a = 2 * Math.PI * i / around, c = Math.cos(a), s = Math.sin(a);
        const h = y + (profileY - y) * s ** 4 - skew * c;
        row.push(!width && i ? row[0] : pushVert(shell, centre + width * c, h, -centreShift - reach * s));
      }
      if (previous) for (let i = 0; i < around; i++) {
        const k = (i + 1) % around, ids = [previous[i], previous[k], row[k], row[i]];
        if (j === 1) ids.shift();
        if (j === rings.length - 1) ids.pop();
        const b = ids[0] * 3;
        face(shell, ids, skin(shell.verts[b], shell.verts[b + 1], shell.verts[b + 2]));
      }
      previous = row;
    }
    // Follow the same elliptical rings under the face. Only the upper
    // shoulders bend in height, above the tops of both brows.
    const front = (x, y) => {
      let j = 1;
      while (rim[rings[j]][0] < y) j++;
      const a = rim[rings[j - 1]], b = rim[rings[j]], t = (y - a[0]) / (b[0] - a[0]);
      const w = a[1] + (b[1] - a[1]) * t, d = a[3] + (b[3] - a[3]) * t;
      return d * Math.sqrt(1 - ((x - ox) / w) ** 2) - centreShift;
    };
    // Each edge is one Bezier in the portrait's 2000 px frame, outer corner to inner.
    // Sample the curves on the fruit so even a long brow follows the shell in profile.
    const steps = 32;
    const curve = (points) => Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps, p = points.map(v => v.slice());
      for (let n = p.length - 1; n; n--) for (let j = 0; j < n; j++) {
        for (let k = 0; k < 2; k++) p[j][k] += (p[j + 1][k] - p[j][k]) * t;
      }
      return p[0];
    });
    const onFace = ([px, py], lift) => {
      const x = (px - 975) / 71, y = (1006 - py) / 71;
      return [x, y, front(x, y) + lift];
    };
    // Return each raised outline into the peel. Keep the rim's side normals
    // separate from the front so a thin eyelid stays smooth in close-up.
    const seat = (g, outline, color) => {
      const rim = outline.map(i => {
        const x = g.verts[3 * i], y = g.verts[3 * i + 1], z = g.verts[3 * i + 2];
        return [pushVert(g, x, y, z), pushVert(g, x, y, front(x, y) - 0.065)];
      });
      let prev = rim[rim.length - 1];
      for (const next of rim) {
        face(g, [prev[0], prev[1], next[1], next[0]], color);
        prev = next;
      }
    };
    const ribbon = (g, top, bottom, lift, tone, glow = 0, rise = 0) => {
      const color = hexToRgb(tone), forward = top[0][0] < top[steps][0];
      const upper = [], lower = [], across = rise ? [0, 0.22, 0.53, 0.8, 1] : [0, 1];
      let prev;
      for (let i = 0; i <= steps; i++) {
        const a = top[i], b = bottom[i], h = rise * Math.min(1, (b[1] - a[1]) / 38);
        const row = across.map(t => pushVert(g, ...onFace(
          [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], lift + h * 4 * t * (1 - t))));
        upper.push(row[0]);
        if (i && i < steps) lower.push(row[row.length - 1]);
        if (prev) for (let j = 1; j < row.length; j++) {
          const q = [prev[j - 1], row[j - 1], row[j], prev[j]];
          if (i === 1) q.pop();
          if (i === steps) q.splice(1, 1);
          face(g, forward ? q.reverse() : q, color, { emissive: glow });
        }
        prev = row;
      }
      const outline = upper.concat(lower.reverse());
      seat(g, forward ? outline.reverse() : outline, color);
    };
    const brow = (upper, lower) => ribbon(features, curve(upper), curve(lower), 0.055, "#542920", 0, 0.11);
    brow([[583, 901], [670, 810], [630, 803], [753, 804], [888, 777], [888, 831]],
      [[583, 901], [697, 850], [762, 833], [717, 831], [888, 865], [888, 831]]);
    brow([[1350, 912], [1339, 822], [1231, 779], [1192, 824], [1061, 782], [1061, 839]],
      [[1350, 912], [1276, 854], [1249, 828], [1147, 838], [1061, 861], [1061, 839]]);
    // Model the lower face in the portrait's coordinates. Share vertices across
    // the relief so the bridge, lips and hair stay round in grazing light.
    const relief = (cols, rows, point, pigment, wide = false) => {
      const stride = cols + 1, start = features.verts.length / 3;
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const [x, y, h] = point(i / cols, j / rows);
        const k = pushVert(features, ...onFace([x, y], h));
        if (i && j) face(features, [k - stride - 1, k - 1, k, k - stride], pigment((i - 0.5) / cols, (j - 0.5) / rows));
      }
      // The ends of the lips, the cheek folds and the spots converge to
      // single points. Only the nose and the two tufts have wide ends.
      const edge = [];
      for (let i = cols; i >= 0; i--) edge.push(start + i);
      if (wide) for (let j = 1; j < rows; j++) edge.push(start + j * stride);
      for (let i = wide ? 0 : 1; i <= (wide ? cols : cols - 1); i++) edge.push(start + rows * stride + i);
      if (wide) for (let j = rows - 1; j > 0; j--) edge.push(start + j * stride + cols);
      seat(features, edge, pigment(0.5, 0));
    };
    // A low bridge broadens into two wings. The nostrils sit in the underside
    // at (935, 1029) and (1021, 1029), just above the part in the mustache.
    const bell = (x, y) => Math.exp(-x * x - y * y);
    const nose = (x, y) => {
      const wing = Math.abs(x - 978) - 43;
      const bridge = bell((x - 975) / 32, (y - 961) / 70);
      const tip = bell((x - 976) / 47, (y - 1003) / 46);
      const side = bell(wing / 26, (y - 1018) / 24);
      const hollow = bell(wing / 16, (y - 1029 - wing * 0.08) / 7);
      return 0.13 * bridge + 0.33 * tip + 0.16 * side - 0.045 * hollow - 0.022;
    };
    const nosePoint = (t, v) => {
      const x = 978 + (t - 0.5) * 182, y = 1086 - 247 * (1 - v) ** 1.6;
      return [x, y, nose(x, y)];
    };
    relief(24, 20, nosePoint, (t, v) => {
      const [x, y, h] = nosePoint(t, v), warmth = Math.min(1, Math.max(0, h * 2.6));
      return [Math.round(192 + 22 * warmth), Math.round(34 + 21 * warmth), Math.round(32 + 3 * warmth)];
    }, true);
    for (const side of [-1, 1]) {
      relief(16, 4, (t, v) => {
        const a = Math.PI * t, x = 978 + side * 43 - 18 * Math.cos(a);
        const y = 1029 + (v - 0.5) * 14 * Math.sin(a) - side * 1.6 * Math.cos(a);
        return [x, y, nose(x, y) + 0.019];
      }, (t, v) => hexToRgb(v < 0.25 || v > 0.75 ? "#a12715" : "#851f13"));
    }

    // A shallow fold on each cheek, tapering away before the nose. The
    // softer shadow below the lid follows each eye even during a blink.
    const underEye = (x0, x1, y0, y1, bow, drop) => {
      relief(14, 6, (t, v) => {
        const w = 4 * t * (1 - t), arc = w * (bow + drop * v);
        const y = y0 + (y1 - y0) * t + arc;
        const rise = 0.007 * w * Math.sin(Math.PI * v) ** 2;
        return [x0 + (x1 - x0) * t, y, 0.009 + rise];
      }, (t, v) => {
        const w = Math.sin(Math.PI * t);
        const shade = w * (24 * bell((v - 0.19) / 0.15, 0) + 12 * bell((v - 0.8) / 0.12, 0));
        return [Math.round(186 - shade), Math.round(30 - 0.23 * shade), Math.round(34 - 0.13 * shade)];
      });
    };
    underEye(663, 881, 923, 897, 13, 33);
    underEye(1068, 1254, 899, 927, 16, 34);

    // The small, warm brown freckle below his left eye, on the viewer's right.
    relief(12, 4, (t, v) => {
      const a = Math.PI * t, s = Math.cos(a);
      return [1296 - 5.6 * s, 968 + 1.3 * s + (v - 0.5) * 15 * Math.sin(a), 0.016];
    }, (t, v) => hexToRgb(t < 0.2 || t > 0.8 || v < 0.25 || v > 0.75 ? "#89271e" : "#59231e"));

    // A soft, slightly uneven pout. Roll each lip up from the peel and
    // feather its colour towards the cheeks at the two corners.
    const mouth = (t, v) => {
      const a = Math.PI * t, x = 973 - 107 * Math.cos(a), w = Math.sin(a);
      const line = 1123 - 5 * t, top = line - 25 * w ** 1.75, bottom = line - 7 * w ** 2.15;
      const lift = 0.015 + 0.073 * w;
      if (v >= 0.4 && v <= 0.6) return [x, top + (bottom - top) * (v - 0.4) * 5, lift];
      const upper = v < 0.4, f = (upper ? 0.4 - v : v - 0.6) / 0.4;
      const y = upper ? top - 20 * w * f : bottom + 28 * w * f;
      const rise = (upper ? 0.032 : 0.068) * w * Math.sin(Math.PI * f);
      return [x, y, 0.015 + ((lift - 0.015) * (1 - f) + rise) * (1 - f * f)];
    };
    relief(28, 10, mouth, (t, v) => {
      const w = Math.sin(Math.PI * t);
      if (v > 0.4 && v < 0.6) return [Math.round(140 - 86 * w), 25, 18];
      const upper = v < 0.4, f = (upper ? 0.4 - v : v - 0.6) / 0.4;
      const shade = w * (1 - f) ** 2, blush = w * Math.sin(Math.PI * f);
      return [Math.round(192 - 80 * shade + (upper ? -20 : 20) * blush),
        Math.round(34 - 9 * shade + (upper ? 12 : 27) * blush), Math.round(32 - 13 * shade - 5 * blush)];
    });

    // Two independently swept tufts with fine chestnut streaks following the curl.
    for (const s of [-1, 1]) {
      const tuft = (f, v) => {
        const run = 1 - (1 - f) ** 1.55, arc = Math.sin(Math.PI * v);
        const x = 976 + s * (13 + (s < 0 ? 119 : 123) * run + (v - 0.5) * (12 - 19 * f) * (1 - f) - 4 * arc * (1 - run));
        const mid = 1068 + 5 * f + 41 * f ** 2 + (s < 0 ? 2 : -1) * run;
        const width = 14 * (1 - f ** 3) * (0.6 + 0.4 * (1 - (1 - f) ** 9));
        const h = 0.018 + (0.05 + 0.16 * arc) * Math.sin(Math.PI * f) ** 0.4;
        return [x, mid + (2 * v - 1) * width, h];
      };
      // Shade the strands on the tuft itself, including when seen edge-on.
      const shades = Array.from({ length: 40 }, () => rand());
      relief(shades.length, 4, (t, v) => tuft(s < 0 ? 1 - t : t, v), t => {
        const k = shades[Math.floor(t * shades.length)];
        return [Math.round(63 + 45 * k), Math.round(29 + 23 * k), Math.round(19 + 14 * k)];
      }, true);
    }
    // Give the button the fruit's front bounds, with half a unit of
    // breathing room on each side. The leaf stays in the rendered head.
    const lift = 1.85, { min, max, center } = BL.scene.boundsOf(merge(shell, features)), portraitFrame = geometry();
    const z = center[2] * depthScale * u;
    pushVert(portraitFrame, (min[0] - 0.5) * u, (min[1] + lift - 0.5) * u, z);
    pushVert(portraitFrame, (max[0] + 0.5) * u, (max[1] + lift + 0.5) * u, z);
    headNode.skins = { portraitFrame };
    // The brows, nose, mouth and mustache are one piece under the head, shared
    // by both blink poses, so the file carries them once.
    {
      const shared = H.scaled(BL.models.moved(features, 0, lift, 0), u);
      for (let i = 2; i < shared.verts.length; i += 3) shared.verts[i] *= depthScale;
      settle(shared);
      shared.smooth = true;
      const node = BL.scene.createNode({ geometry: shared });
      // The face button paints back to front: keep these over the peel's larger faces.
      node.depthBias = -0.03;
      BL.scene.addChild(headNode, node);
    }
    const stem = geometry();
    H.loft(stem, [[4.24, 0.28, 0.29, 0.14], [5.83, 0.34, 0.33, 0.18, 0.05, -0.08],
      [7.45, 0.63, 0.5, 0.31, -0.04, -0.18], [7.56, 0.55, 0.42, 0.21, -0.02, -0.18]], ["#334820", "#34582b", "#6e8839"]);
    let last;
    for (const [x, y, z, w] of [[0.1, 5.05, 0, 0.05], [1.19, 6.56, 0, 0.21], [2.11, 7.72, 0.08, 0.88], [3.38, 8.61, 0.24, 1.19], [4.91, 9.43, 0.5, 0.61], [6.42, 10.51, 0.58, 0.01]]) {
      const row = [-1, 0, 1].map(a => [x - 0.58 * w * a, y + w * a * 0.77, z - w * (a * 0.62 + Math.abs(a) * 0.26)]);
      if (last) for (let j = 0; j < 2; j++) H.both(stem, [last[j], last[j+1], row[j+1], row[j]], j ? "#65ad3b" : "#1c853d", j ? "#277341" : "#175535");
      last = row;
    }
    const crown = BL.models.moved(stem, 0.25, 0, -centreShift * 0.92);
    const eyes = (closed) => {
      const g = geometry();
      const eye = (upper, lower, cx, cy, radius, lights) => {
        // Scale both lids, the iris and its highlights about this eye's centre.
        const size = 1.025, midX = (upper[0][0] + upper[upper.length - 1][0]) / 2, midY = cy + radius / 2;
        const scaleX = x => midX + size * (x - midX), scaleY = y => midY + size * (y - midY);
        const lidCurve = points => curve(points.map(([x, y]) => [scaleX(x), scaleY(y)]));
        const top = lidCurve(upper), bottom = lidCurve(lower);
        cx = scaleX(cx);
        cy = scaleY(cy);
        radius *= size;
        const line = (edge, width, lift, tone) => ribbon(g, edge.map(([x, y], i) =>
          [x, y - size * width * Math.pow(Math.sin(Math.PI * i / (edge.length - 1)), 0.45)]), edge, lift, tone);
        if (closed) {
          line(bottom, 10, 0.04, "#671721");
          return;
        }
        ribbon(g, top, bottom, 0.034, "#fff7e3", 0.12);
        // Start the iris and pupil at the same lid, preserving their rounded lower edges.
        const iris = (r, lift, tone) => {
          const arc = [], cap = [];
          for (let i = 0; i <= steps; i++) {
            const a = i * Math.PI / steps, x = cx - r * Math.cos(a);
            let j = 1;
            while ((x - top[j][0]) * (top[steps][0] - top[0][0]) > 0) j++;
            const [x0, y0] = top[j - 1], [x1, y1] = top[j];
            const lid = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
            cap.push([x, lid]);
            arc.push([x, lid + (cy + r - lid) * Math.sin(a)]);
          }
          ribbon(g, cap, arc, lift, tone);
        };
        iris(radius, 0.064, "#3d261f");
        iris(radius * 0.77, 0.09, "#1e181b");
        for (const [x, y, w, h] of lights) {
          const oval = Array.from({ length: 16 }, (_, i) => {
            const a = i * Math.PI / 8;
            return onFace([scaleX(x + w * Math.cos(a)), scaleY(y + h * Math.sin(a))], 0.108);
          });
          H.poly(g, oval, "#fffdf1", H.FRONT, 0.55);
          seat(g, g.faces[g.faces.length - 1].i, hexToRgb("#fffdf1"));
        }
        line(top, 10, 0.116, "#69221c");
      };
      eye([[705, 910], [730, 874], [798, 865], [839, 882], [881, 861], [881, 874]],
        [[705, 910], [747, 943], [809, 916], [860, 937], [881, 892], [881, 874]],
        795, 872, 52, [[770, 891, 5, 5], [791, 881, 9, 5.5]]);
      eye([[1225, 912], [1182, 875], [1165, 874], [1123, 873], [1068, 871], [1068, 877]],
        [[1225, 912], [1190, 943], [1134, 933], [1082, 938], [1068, 892], [1068, 877]],
        1140, 877, 50, [[1116, 887, 5.5, 4.5], [1136, 880, 8, 4.5]]);
      const head = H.scaled(BL.models.moved(merge(shell, crown, g), 0, lift, 0), u);
      for (let i = 2; i < head.verts.length; i += 3) head.verts[i] *= depthScale;
      // Only the open eyes have highlights. Omit the all-zero emission
      // channel on the closed head to keep the two poses within bake size.
      settle(head, !closed);
      head.smooth = true;
      return head;
    };
    return { headOpen: eyes(false), headClosed: eyes(true) };
  };
  // Elliptical rings, from bottom to top. Share a ring's vertices around the curve.
  const round = (g, rows, colors, count = 12, cap = true) => {
    let prev;
    for (const [i, [y, rx, rz, x = 0, z = 0]] of rows.entries()) {
      const tone = hexToRgb(typeof colors === "string" ? colors : colors[Math.max(0, i - 1)]);
      const ring = Array.from({ length: count }, (_, j) => {
        const a = j * Math.PI * 2 / count;
        return pushVert(g, x + rx * Math.sin(a), y, z + rz * Math.cos(a));
      });
      if (!prev) face(g, ring.slice().reverse(), tone);
      else for (let j = 0; j < count; j++) {
        const k = (j + 1) % count;
        face(g, [prev[j], prev[k], ring[k], ring[j]], tone);
      }
      if (cap && i === rows.length - 1) face(g, ring, tone);
      prev = ring;
    }
    return prev;
  };
  // A hand in wrist space. X follows the handle, +Z faces the palm and +Y
  // leads back up the forearm. Mirror the finished glove for the other side.
  const palmScale = 1.12, pitch = 0.90, gripSides = 12, palmTurn = 0.46;
  const gloveColor = "#dcd5c1";
  const glove = (side, u, pose) => {
    const g = geometry(), tone = hexToRgb(gloveColor), open = pose === "open", grip = pose === "grip";
    const n = gripSides, quarter = n / 4, roots = [];
    // Orient each cross-section across the finger, even as the thumb comes
    // diagonally over the pads. Keeping opposite points paired gives the
    // seated hand solver its joint centres.
    const ring = (x, y, z, w, d, curl = 0, spread = 0) => {
      const c = Math.cos(spread), s = Math.sin(spread);
      return Array.from({ length: n }, (_, j) => {
        const a = j * 2 * Math.PI / n, across = w * Math.sin(a), depth = d * Math.cos(a);
        const rise = depth * Math.sin(curl);
        return pushVert(g, x + across*c - rise*s, y + across*s + rise*c, z + depth*Math.cos(curl));
      });
    };
    const join = (a, b, thumbOpening = false) => {
      for (let j = 0; j < a.length; j++) {
        if (thumbOpening && j >= 10 && j < 14) continue;
        const k = (j + 1) % a.length;
        face(g, [a[j], a[k], b[k], b[j]], tone);
      }
    };
    // Finish each pad with a round dome tangent to the last joint. The
    // moving fingers run tip first, with the last ring fixed to the palm.
    const digit = path => {
      const [x, y, z, w, d, curl, spread = 0] = path.at(-1);
      for (const a of [0.48, 0.94, 1.36]) {
        const along = d * Math.sin(a), r = Math.cos(a);
        path.push([x + along*Math.cos(curl)*Math.sin(spread), y - along*Math.cos(curl)*Math.cos(spread),
          z + along*Math.sin(curl), w*r, d*r, curl, spread]);
      }
      let prior;
      for (let i = path.length - 1; i >= 0; i--) {
        const row = ring(...path[i]);
        if (prior) join(prior, row);
        else face(g, row.slice().reverse(), tone);
        prior = row;
      }
      return prior;
    };
    const contact = (shaft - 0.02) / palmScale;
    const [baseY, baseZ, tilt] = open ? [-0.27, -0.08, 0] : grip ? [-0.52, -0.74, 0.61] : [-0.55, -0.22, 0.97];
    for (let j = -1; j <= 1; j++) {
      const x = pitch*j, r = j < 0 ? 0.39 : j > 0 ? 0.41 : 0.42;
      const path = [[x, baseY, baseZ, pitch/2, 0.46, tilt]];
      if (open) {
        // A shallow fan, with the outer finger shorter and more curled.
        const short = j < 0 ? 0.24 : j > 0 ? 0.10 : 0, curl = 0.65 - 0.15*j;
        path.push([x, -0.50 + short*0.5, -0.07, 0.44, 0.44, 0.08],
          [x*1.01, -0.75 + short*0.6, -0.04, r+0.015, r+0.015, 0.15],
          [x*1.025, -1.01 + short*0.7, 0.01, r, r, 0.25],
          [x*1.06, -1.24 + short*0.9, 0.10, r, r, curl*0.77],
          [x*1.09, -1.46 + short, 0.25 - j*0.055, r*0.96, r*0.96, curl]);
      } else if (grip) {
        // Keep the inside of the pads tangent to the shaft.
        for (const a of [0.93, 1.32, 1.74, 2.16, 2.56 - 0.10*Math.abs(j)]) {
          const radius = contact + r;
          path.push([x, -radius*Math.sin(a), -radius*Math.cos(a), 0.442, r, a]);
        }
      } else {
        // The knuckles describe an arc, with the fingertips tucked into the palm.
        const lift = j < 0 ? 0.12 : j > 0 ? 0.07 : 0;
        path.push([x*0.98, -0.64 + lift, -0.04, 0.46, 0.46, 1.32],
          [x*0.95, -0.65 + lift, 0.18, 0.47, 0.47, 1.86],
          [x*0.92, -0.53 + lift, 0.38, 0.47, 0.45, 2.38],
          [x*0.90, -0.29 + lift, 0.47, 0.45, 0.43, 2.95],
          [x*0.90, 0.02 + lift, 0.37, 0.42, r, 3.69]);
      }
      roots.push(digit(path));
    }
    // Two shared edges close each web. Continue the perimeter as one
    // curved surface to the cuff, without pinching the back of the hand.
    const rim = [], profile = [], weld = new Map();
    for (let f = 0; f < 3; f++) {
      for (let j = -quarter; j < 3*quarter; j++) {
        const at = roots[f][(j+n)%n], rightWeb = f < 2 && Math.abs(j-quarter) <= 1;
        const leftWeb = f > 0 && (j <= 1-quarter || j >= 3*quarter-1);
        const t = j*Math.PI*2/n;
        const x = pitch*(f-1 + (rightWeb ? 0.5 : leftWeb ? -0.5 : 0.5*Math.sin(t)));
        const edge = x / (1.5*pitch), width = Math.sqrt(Math.max(0, 1 - edge**4));
        const sign = j > quarter ? -1 : 1;
        const z = (j === quarter || j === -quarter) ? 0 : sign * width * 0.47;
        const h = (open ? 0.12 : 0.09)*edge*edge;
        const i = 3*at;
        g.verts[i] = x;
        g.verts[i+1] = baseY + h + z*Math.sin(tilt);
        g.verts[i+2] = baseZ + z*Math.cos(tilt);
        if (rightWeb) weld.set(roots[f+1][n-j], at);
      }
    }
    for (const f of g.faces) for (let i = 0; i < f.i.length; i++) f.i[i] = weld.get(f.i[i]) ?? f.i[i];
    for (const back of [false, true]) for (let k = 0; k < 3; k++) {
      const row = roots[back ? 2-k : k];
      for (let j = -quarter + (k ? 1 : 0); j < quarter - (k === 2 ? 0 : 1); j++) {
        const id = row[(j + (back ? n/2 : n)) % n];
        rim.push(weld.get(id) ?? id);
        profile.push([g.verts[id*3] / (1.5*pitch), back ? -1 : 1]);
      }
    }
    const palm = open ? [[0, -0.04, 1.34, 0.56, 0], [0.26, 0, 1.26, 0.63, 0],
      [0.53, 0, 1.10, 0.64, 0], [0.76, 0, 0.86, 0.61, 0]]
      : grip ? [[-0.26, -0.87, 1.37, 0.45, 0.29], [0.09, -0.91, 1.35, 0.45, -0.10],
        [0.46, -0.79, 1.28, 0.47, -0.49], [0.72, -0.53, 1.18, 0.465, -0.74],
        [0.91, -0.32, 0.93, 0.52, -0.46], [1.16, -0.105, 0.74, 0.56, -0.09],
        [1.32, -0.11, 0.35, 0.30, 0]]
      : [[-0.29, -0.43, 1.36, 0.51, 0.42], [0.09, -0.37, 1.32, 0.68, -0.06],
        [0.50, -0.21, 1.22, 0.73, -0.38], [0.73, -0.10, 1.00, 0.66, -0.43]];
    if (!grip) palm.push([0.94, 0, 0.75, 0.60, 0], [1.23, 0, 0.56, 0.52, 0]);
    const rows = [];
    let prev = rim;
    for (const [y, z, w, d, tilt] of palm) {
      const row = profile.map(([x, sign], j) => {
        if (grip && rows.length === 4 && j > 10 && j < 14) return -1;
        if (grip && x > 0 && rows.length >= 3 && rows.length <= 5) x *= x;
        const depth = sign*d*Math.sqrt(Math.max(0, 1-Math.abs(x)**(w > 1 ? 3 : 2)));
        const heel = grip ? (rows.length === 3 ? 0.11 : rows.length === 4 ? 0.24 : 0) * Math.max(0, x)**3 : 0;
        return pushVert(g, x*w + heel, y+depth*Math.sin(tilt), z+depth*Math.cos(tilt));
      });
      join(prev, row, grip && (rows.length === 4 || rows.length === 5));
      rows.push(row);
      prev = row;
    }
    face(g, prev, tone);
    // The thumb opposes the fingers around a handle and crosses a closed fist.
    const thumb = open ? [[0.40, 0.44, 0.02, 0.39, 0.39, 0.40, 1.17],
      [0.70, 0.31, 0.21, 0.43, 0.42, 0.55, 0.95], [0.92, 0.10, 0.41, 0.41, 0.40, 0.58, 0.60],
      [1.05, -0.14, 0.58, 0.39, 0.38, 0.48, 0.30], [1.11, -0.39, 0.68, 0.37, 0.36, 0.30, 0.02],
      [1.08, -0.61, 0.74, 0.35, 0.35, 0.16, -0.30]]
      : grip ? [[0.80, 0.97, 0.13, 0.51, 0.50, 1.42, 0.09], [0.87, 0.86, 0.45, 0.46, 0.45, 1.08, 0],
        [0.85, 0.54, 0.74, 0.43, 0.42, 0.60, 0], [0.70, 0.08, 0.90, 0.40, 0.40, 0.06, -0.30]]
      : [[0.55, 0.32, -0.19, 0.37, 0.37, 2.12, -0.81], [0.73, 0.44, 0.12, 0.49, 0.49, 1.89, -0.81],
        [0.80, 0.46, 0.39, 0.50, 0.50, 1.53, -0.81], [0.76, 0.37, 0.64, 0.49, 0.49, 1.03, -0.81],
        [0.64, 0.16, 0.88, 0.46, 0.46, 0.67, -0.82], [0.42, -0.07, 1.02, 0.44, 0.44, 0.28, -0.94],
        [0.18, -0.23, 1.06, 0.425, 0.425, 0.04, -1.15], [-0.06, -0.35, 1.04, 0.40, 0.40, -0.14, -1.32]];
    const base = digit(thumb);
    if (grip) {
      // Stitch the twelve points of the heel to the four-by-two opening
      // in the palm. The wrist, thumb and palm share one smooth surface.
      const [pad, heel, cuff] = rows.slice(3);
      for (const v of base) g.verts[3*v+2] -= 0.44 * (g.verts[3*v] - 0.80);
      const opening = [cuff[12], cuff[13], cuff[14], heel[14], pad[14], pad[13],
        pad[12], pad[11], pad[10], heel[10], cuff[10], cuff[11]];
      join(base, opening);
      // Round the web into the wrist without moving the thumb pad, the
      // fingers touching the shaft or the ring buried inside the cuff.
      const seam = new Map([...opening, ...base, heel[15], heel[16], pad[15]].map(v => [v, []]));
      for (const { i } of g.faces) for (let j = 0; j < i.length; j++)
        seam.get(i[j])?.push(i[(j+1) % i.length]);
      for (let pass = 0; pass < 5; pass++) {
        const p = g.verts.slice();
        for (const [v, around] of seam) for (let k = 0; k < 3; k++) {
          const mean = around.reduce((s, a) => s + p[3*a + k], 0) / around.length;
          g.verts[3*v+k] = (p[3*v+k] + mean) * 0.5;
        }
      }
    } else face(g, base, tone);
    const c = Math.cos(palmTurn), s = Math.sin(palmTurn);
    for (let i = 0; i < g.verts.length; i += 3) {
      const x = g.verts[i], z = g.verts[i+2];
      g.verts[i] = side * (open ? x*c-z*s : x);
      if (open) g.verts[i+2] = x*s+z*c;
    }
    if (side < 0) for (const f of g.faces) f.i.reverse();
    g.smooth = true;
    return settle(H.scaled(g, u));
  };
  const stocking = (side, u) => {
    const g = geometry(), black = "#242127", sole = "#16131a";
    H.loft(g, [[0.72, 1.01, 1, 0.56], [-2.82, 0.93, 0.98, 0.5], [-3.4, 0.92, 0.96, 0.52],
      [-3.86, 0.9, 0.94, 0.5], [-5.1, 0.86, 0.88, 0.51], [-6.28, 0.81, 0.81, 0.44]], [linen, linen, cream, cream, cream]);
    H.loft(g, [[-3.31, 0.92, 0.98, 0.5], [-3.4, 1.06, 1.07, 0.6], [-3.67, 1.06, 1.07, 0.6], [-3.76, 0.95, 0.96, 0.54]],
      ["#fff8e1", "#f9ebca", "#ccbb96"]);
    const shoe = g.verts.length;
    g.foot = g.faces.length;
    round(g, [[-7, 1.93, 2.28, 0, 0.53], [-6.85, 2.1, 2.71, 0, 0.8], [-6.58, 2.14, 2.86, 0, 0.89],
      [-6.47, 2.13, 2.82, 0, 0.88], [-6.05, 2.08, 2.66, 0, 0.79], [-5.58, 1.9, 2.31, 0, 0.56],
      [-5.2, 1.54, 1.6, 0, 0.14], [-4.94, 1.32, 1.3], [-4.78, 1.41, 1.38], [-4.61, 1.34, 1.31]],
      [sole, sole, "#514442", black, black, black, "#302b30", sole, "#3c3539"], 14);
    g.toes = g.faces.length;
    round(g, [[-7, 1.96, 1.77, 0, 3.26], [-6.85, 2.21, 1.95, 0, 3.3], [-6.58, 2.34, 2.02, 0, 3.34],
      [-6.47, 2.36, 2.04, 0, 3.34], [-6.07, 2.36, 2.04, 0, 3.34], [-5.69, 2.21, 1.91, 0, 3.37],
      [-5.34, 1.92, 1.64, 0, 3.4], [-5.09, 1.48, 1.24, 0, 3.48], [-4.94, 0.91, 0.77, 0, 3.55],
      [-4.88, 0.41, 0.35, 0, 3.56]], [sole, sole, "#514442", black, black, black, "#2e292f", "#353035", "#393338"], 18);
    const glint = Array.from({ length: 16 }, (_, i) => {
      const a = i * Math.PI / 8, x = 0.47 * Math.cos(a) - 0.4, z = 4.58 + 0.17 * Math.sin(a);
      return [x, -5.01 - 0.53 * (z - 4.58) - 0.13 * x * x, z];
    });
    H.poly(g, glint, "#aca091", [0, 1, 1]);
    const angle = side * 0.19;
    for (let i = shoe; i < g.verts.length; i += 3) {
      const x = g.verts[i], z = g.verts[i + 2];
      g.verts[i] = x * Math.cos(angle) + z * Math.sin(angle);
      g.verts[i + 2] = (z * Math.cos(angle) - x * Math.sin(angle)) * 0.78;
    }
    // The stride finds the knee seam by its exact height, so these stay unrounded.
    for (const f of g.faces) delete f.emissive;
    return H.scaled(g, u);
  };
  const brain = u => {
    const g = geometry(), pink = hexToRgb("#ee9799"), shade = hexToRgb("#ce707c");
    // The smaller, ridged cerebellum nestles behind a curved brainstem.
    for (const s of [-1, 1]) {
      const rows = [];
      for (let j = 0; j <= 12; j++) {
        const a = (j + 1) * Math.PI / 14, r = Math.sin(a) * (j % 2 ? 0.89 : 1);
        rows.push([0.95 - 1.18 * Math.cos(a), 1.34 * r, 1.38 * r, 1.22 * s, -2.21]);
      }
      round(g, rows, "#d67882", 14);
    }
    round(g, [[-1.49, 0.34, 0.31, 0, -1.07], [-1.35, 0.41, 0.38, 0, -1.04],
      [-0.79, 0.48, 0.46, 0, -0.89], [-0.28, 0.62, 0.58, 0, -0.55],
      [0.03, 0.89, 0.8, 0, -0.32], [0.39, 0.95, 0.85, 0, -0.31],
      [0.81, 0.78, 0.72, 0, -0.42], [1.54, 0.9, 0.8, 0, -0.5]], "#f2af9f", 12);
    // Sweep each hemisphere from the nape to the forehead. Bend the folds
    // over the crown and cut a deeper groove above the temporal lobe.
    const ridge = [0.16, 0.034, 0, 0, 0.034], steps = 40, arcs = 38;
    // The folds keep every ring and line that shapes a groove; the flats between take fewer.
    const along = Array.from({ length: steps + 1 }, (_, i) => steps - i).filter(i => i % 5 < 2 || i % 5 === 4);
    const across = Array.from({ length: arcs + 1 }, (_, j) => j).filter(j => j % 2 === 0 || j === 21);
    for (const side of [-1, 1]) {
      let prev;
      for (const i of along) {
        const row = [], a = Math.PI * i / steps, span = Math.sin(a), pole = i === steps || !i;
        for (const j of across) {
          if (pole && j) { row.push(row[0]); continue; }
          const b = Math.PI * j / arcs;
          const bend = 0.12 * Math.sin(5 * b + 3 * a + side * 0.45) + 0.055 * Math.sin(7 * a - 3 * b);
          const t = a + span * (bend + 0.062 * Math.sin(7 * b - a + side * 0.4));
          const tilt = b + Math.sin(b) * (0.12 * Math.sin(4 * a + b) - 0.22 * Math.cos(a));
          const temple = j === 21 ? 0.13 : Math.abs(j - 21) === 1 ? 0.032 : 0;
          const fold = ridge[i % 5] * (0.71 + 0.29 * Math.cos(5 * b + 6 * a));
          const r = 1 - span * (temple + fold + (j === 0 || j === arcs ? 0.14 : 0));
          const width = Math.sin(t) * Math.sin(tilt);
          const x = 0.018 + 4.35 * Math.pow(Math.max(0, width), 0.76) * r;
          const y = 3.08 + 2.89 * r * Math.sin(t) * Math.cos(tilt) + 0.24 * Math.cos(t);
          const z = -0.28 + 3.98 * r * Math.cos(t);
          row.push(pushVert(g, side * x, y, z));
        }
        if (prev) for (const [n, j] of across.entries()) {
          const k = (n + 1) % across.length;
          const ids = [row[n], row[k], prev[k], prev[n]];
          if (pole) ids.shift();
          if (i === steps - 1) ids.pop();
          const groove = i % 5 === 0 || i % 5 === 4 || j === 20 || j === 21 || j === arcs;
          face(g, side > 0 ? ids : ids.reverse(), groove ? shade : pink);
        }
        prev = row;
      }
    }
    g.smooth = true;
    return settle(H.scaled(g, u));
  };
  const buildApple = (k) => {
    const { parts, u } = k, body = BL.bodyFrameV2.build(k);
    const limb = (rows, colors) => H.scaled(H.loft(geometry(), rows.map(([y, r, z, x = 0]) => [y, r, r, 0.53 * r, x, z]), colors), u);
    // The stride builder copies only referenced vertices into its other poses.
    // Collapse each panel to its diagonal so the invisible rig keeps the same
    // footprint and gear anchors even when the player changes outfits mid-step.
    body.torso = limb([[0.36, 1.4, 0], [2.52, 2.9, 0], [5.25, 3.48, 0.55], [7.4, 2.4, 0.55], [8, 1.3, 0.5]], "#c82222");
    for (const f of body.torso.faces) f.i = [f.i[0], f.i[2], f.i[0]];
    BL.scene.addChild(parts.head, BL.scene.createNode({ geometry: brain(u) }));
    // Centre the sleeve cap on the actual shoulder joint. Its radius stays
    // inside the peel on the inner side even when the arm swings overhead.
    const sleeve = side => {
      const arm = geometry();
      round(arm, [[-5.55, 0.48, 0.48, 0, -0.95], [-5.31, 0.74, 0.74, 0, -0.93],
        [-4.88, 0.86, 0.86, 0, -0.9], [-3.1, 0.87, 0.87, side*0.19, -0.72],
        [-1.65, 0.92, 0.92, side*0.21, -0.4], [-0.64, 0.95, 0.95, side*0.08, -0.15],
        [0, 0.95, 0.95], [0.38, 0.86, 0.86], [0.7, 0.64, 0.64], [0.89, 0.23, 0.23]], linen, 16);
      arm.smooth = true;
      return settle(H.scaled(arm, u));
    };
    body.arm = sleeve(-1);
    body.armL = sleeve(1);
    body.elbow.deltoid = 0;
    // Keep the wrist on the forearm. Its tapered end sits inside the
    // palm as the glove tilts around the handle.
    const wrist = -body.elbow.length / u;
    const fore = geometry();
    round(fore, [[wrist+0.54, 0.51, 0.51], [wrist+1.14, 0.76, 0.76], [wrist+1.24, 0.92, 0.92],
      [wrist+1.36, 1.00, 1.00], [wrist+1.55, 1.00, 1.00], [wrist+1.68, 0.94, 0.94],
      [wrist+1.76, 0.80, 0.80], [wrist+1.78, 0.73, 0.73], [wrist+2.04, 0.74, 0.74],
      [-0.6, 0.89, 0.89], [0.17, 0.84, 0.84], [0.67, 0.47, 0.47]],
      [gloveColor, gloveColor, cream, cream, cream, gloveColor, gloveColor, linen, linen, linen, linen], 16);
    fore.smooth = true;
    body.forearm = body.forearmL = settle(H.scaled(fore, u));
    body.armScale = 0.885;
    body.elbow.walk = 0.94;
    body.elbow.run = 1.39;
    const size = palmScale * u / body.armScale;
    for (const [side, fingers] of [[1, parts.fingersL], [-1, parts.fingersR]]) {
      const grip = glove(side, size, "grip"), open = glove(side, size, "open");
      if (side === 1) body.handL = grip;
      else body.handR = grip;
      fingers.skins = { fist: grip, closed: glove(side, size, "closed"), open, table: open };
    }
    // Grip measurements are in body units, after the arm scale. Use the
    // outline of the opposing thumb instead of the stock body's thumb.
    const v = body.handR.verts;
    body.fist.palm = body.fist.span = 0;
    const ring = gripSides * 3, start = v.length - 7 * ring;
    for (let i = 0; i < v.length; i += 3) {
      body.fist.span = Math.max(body.fist.span, -v[i] * body.armScale);
      if (i < start) body.fist.palm = Math.max(body.fist.palm, v[i+2] * body.armScale);
    }
    body.fist.tip = [];
    for (let i = start; i < v.length; i += ring) body.fist.tip.push(v[i+2] * body.armScale, v[i+1] * body.armScale);
    body.armX = 6.93 * u;
    // Keep the leg pivots where seated knees clear the edge. Move the face and both
    // arms together so the fruit's front and back are equidistant from the hips.
    const hips = 0.68 * u, faceZ = hips + centreShift * depthScale * u;
    parts.armR.position.z = parts.armL.position.z = faceZ + 0.92 * u;
    body.armDrop = 1.45 * u;
    body.back = ((depth + 2 * centreShift) * depthScale + 0.05) * u - faceZ;
    body.legX = 1.57 * u;
    const stride = 0.665;
    k.u = stride * u;
    body.leg = stocking(-1, k.u);
    body.legL = stocking(1, k.u);
    body.legExtra = 8 * stride - k.legH / u;
    parts.legL.position.z = parts.legR.position.z = hips;
    parts.head.position.y = 2.15 * u;
    parts.head.position.z = faceZ;
    return { ...body, ...apple(u, parts.head) };
  };
  const python = (ride) => {
    // Coil around the pack, with the chin resting on the lobe opposite the leaf.
    const path = ride ? [[32, 24, -28], [31, 46, -29], [11, 55, -43], [-21, 50, -46], [-35, 35, -32], [-19, 22, -44],
      [16, 24, -47], [32, 43, -33], [22, 61, -21], [-7, 65, -23], [-24, 68, -16], [-25, 71, 0]] :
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
    return settle(BL.heroBody.scaled(merge(...parts), .01));
  };
  BL.characters.add({
    handle: "w-s-bitcoin",
    joined: 1788800916,
    lastCommit: 1788178261,
    look: { frame: 2, skin: linen, height: 0.96, stoneAxe: true, hairless: true,
      headGlossFaces: around * (rings.length - 1),
      // One shell from crown to hip. Eye height uses model cells. The hands, belt,
      // slung gear and seat clearances are offsets in the island's pose frames.
      shell: {
        version: 1, eye: 3.335, extend: true, seatHip: 0.04, seatHand: 0.009, pack: 0.011, palmTurn,
        perch: -1,
        legs: { thigh: 0.48, seated: 0.15, knee: 0.85, calfStart: 0.15, calfEnd: 0.49,
          sweep: 0.25, roll: 0.36, stride: 0.14, lift: 0.09 },
        // Each open digit has nine rings of twelve. The thumb follows six 28-point palm rings.
        glove: { sides: gripSides, rings: 9, hinge: 5, starts: [0, 108, 216, 492], rootWeight: 0.55, hingeWeight: 0.5 },
        // Angular offsets by digit. The shared poses supply the timing of each movement.
        cup: { outer: [0.46, 0.37, -0.22], middle: [-0.43, 0.18, 0.52, -0.045],
          index: [-0.56, 0.21, 0.21], thumb: [0.57, -0.28, 0.51, 0.36, -0.19] },
        riffle: { outer: [0.32, -0.36, 0.42, 0.21, 0.32, -0.15], middle: [0.1, -0.39, -0.14, 0.26, 0.33, -0.31, 0.09],
          index: [0.22, -0.52, -0.25, 0.38, -0.48, 0.35, -0.14], thumb: [0.32, -0.45, 0.18, 0.46, -0.36, -0.42, 0.33] },
        signal: { outer: [0.97, -0.16, 0.86, -0.39, -0.1, 0.08], middle: [0.91, -0.12, 0.95, -0.32],
          index: [0.19, -0.1, -0.24, 0.2, -0.08], thumb: [0.38, -0.23, 0.42, -0.28] },
        portrait: { width: 0.75, spread: 0.96, drop: 0.84, center: 0.45, light: 1.35 },
        // Resting angles, then the rotations added as the body leans and walks.
        stance: { shoulder: -0.075, lean: -0.58, spread: 0.053, elbow: 0.064, fold: 1.21,
          walk: 1.75, run: 1.56, closed: 2.69, roll: 0.12 },
        controls: { seatForward: 0.625, seatLift: 0.28, wheelShift: 0.023, wheelPole: 0.85, wheelTilt: -0.95,
          barSpan: 0.322, barPole: -0.13, crank: 0.52, rowWidth: 1.68, rowReach: 0.515, rowTravel: 0.04, camera: 0.65 },
        // Base curl, tip curl and spread in the order the open glove builds the fingers, thumb last.
        table: { fingers: [0.18, 0.48, -0.12, 0.14, 0.39, 0, 0.09, 0.32, 0.1, 0.43, 0.28, 0.46],
          lean: 0.57, forward: 0.096, span: 0.365, near: 0.054, far: 0.144, wrist: 0.006, clearance: 0.42, rise: 0.46,
          shuffle: 0.30, tap: [-0.29, 0.202, 0.72], tapDrop: 0.232, tapTurn: [0.35, 0.33], sweep: [0.48, 0.135], sweepTurn: [-0.55, 1.19] },
        handling: { magazine: [-1.3, -0.32, 0.065], arm: -1.04, spare: [-0.098, 0.109, 0.432],
          tuck: [-0.29, -0.046, -0.074], pole: -0.68, arc: [0.36, 0.29], handArc: [0.255, -0.17, 0.155],
          snack: [-0.04, -0.044], scale: 0.4, reach: 0.196, drop: 0.085, turns: [0.09, 0.39, 0.42] },
        rifle: { stock: -0.4, guard: 0.3, carry: [0.012, 0.104, 0.538], sling: [0.007, 0.052],
          pitch: -0.38, yaw: 1.26, bash: [0.139, 0.032], floor: 0.062, aimSide: [0.12, 0.07, 0.28],
          aimDrop: [-0.37, -0.43], reach: [0.93, 0.991], sight: [0.9995, 0.94],
          grip: [-0.236, 0.179, 0.476], tuck: [-0.152, -0.116, -0.118],
          swapCarry: [0.052, 0.33, 0.568], swapAim: [0.002, 0.33, 0.537],
          reloadTurn: [-0.69, 1.55, 0.21], swapTurn: [-0.37, 1.665, 0.035], reloadPole: -0.16,
          reload: [-0.388, 0.063, 0.358], support: [0.414, 0.064, 0.422], swap: [0.444, -0.105, 0.274],
          belt: [0.376, -0.043, 0.206], spare: [0.405, -0.043, 0.033] },
        axe: { sling: [0.019, 0.084], hang: 1.15, pitch: 1.04, grip: 0.25, lift: 0.002, seated: 0.12,
          shoulder: 0.24, lean: 1.12, chop: 1.14, tilt: 0.46 },
        sleep: { back: 0.23, lower: -0.68, upper: -0.63, spread: 0.10, fold: 0.32, elbow: -0.34, bend: 0.48, sidePitch: 0.31, backPitch: 0.22, offset: 0.115 }
      } },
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
