// Frosty the yeti — drawn as inline SVG so he works offline and stays crisp at any size.
// frostySVG(mood) -> full body; frostyHead() -> small head for the Start button / icons.
(function () {
  const OUT = "#7cc3da", NAVY = "#0b2a3a", SKIN = "#bfefff";

  // Fluffy outline: scallops around an ellipse, tufts pointing outward.
  function shag(cx, cy, rx, ry, n, amp, rot = 0) {
    const pts = [];
    const step = (Math.PI * 2) / n;
    const P = (a, k) => [cx + Math.cos(a + rot) * rx * k, cy + Math.sin(a + rot) * ry * k];
    let [x0, y0] = P(0, 1 - amp * 0.35);
    pts.push(`M${x0.toFixed(1)} ${y0.toFixed(1)}`);
    for (let i = 0; i < n; i++) {
      const a = i * step;
      const wob = 1 + amp * (0.75 + 0.5 * Math.sin(i * 2.3)); // uneven tufts look hand-drawn
      const [qx, qy] = P(a + step / 2, wob);
      const [ex, ey] = P(a + step, 1 - amp * 0.35);
      pts.push(`Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    }
    return pts.join(" ") + "Z";
  }

  const FACES = {
    happy: {
      brows: `<path d="M42 41 Q50 36 57 41" /><path d="M63 41 Q70 36 78 41" />`,
      mouth: `<path d="M48 63 Q60 76 72 63 Q60 69 48 63Z" fill="${NAVY}"/>
              <path d="M53 64.6 L55.5 68.5 L57.6 65.6Z M62.4 65.6 L64.5 68.5 L67 64.6Z" fill="#fff"/>`,
      look: [0, 0],
    },
    think: {
      brows: `<path d="M42 40 Q50 37 57 41" /><path d="M63 37 Q71 33 78 37" />`,
      mouth: `<path d="M52 67 Q58 64.5 68 66.5" fill="none" stroke="${NAVY}" stroke-width="2.2" stroke-linecap="round"/>`,
      look: [2, -2.5],
    },
    alert: {
      brows: `<path d="M42 37 Q50 31 57 36" /><path d="M63 36 Q70 31 78 37" />`,
      mouth: `<ellipse cx="60" cy="67" rx="4.5" ry="5.5" fill="${NAVY}"/><ellipse cx="60" cy="69" rx="2.5" ry="2" fill="#ff8fb0"/>`,
      look: [0, -1],
    },
  };

  function eyes(look) {
    const [dx, dy] = look;
    return [50, 70].map((x) => `
      <ellipse cx="${x}" cy="52" rx="7.2" ry="8.2" fill="#fff" stroke="${NAVY}" stroke-width="1.3"/>
      <circle cx="${x + dx}" cy="${53 + dy}" r="4.2" fill="${NAVY}"/>
      <circle cx="${x + dx + 1.6}" cy="${51 + dy}" r="1.5" fill="#fff"/>
      <rect class="lid" x="${x - 7.6}" y="43.6" width="15.2" height="16.8" rx="7.5" fill="${SKIN}"/>`).join("");
  }

  function defs(id) {
    return `<defs>
      <radialGradient id="fur${id}" cx="45%" cy="35%" r="70%">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#eefaff"/><stop offset="1" stop-color="#c9ecf8"/>
      </radialGradient>
      <linearGradient id="horn${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8cf7ff"/>
      </linearGradient>
    </defs>`;
  }

  function head(id) {
    return `
      <path d="M37 30 Q22 22 24 5 Q33 17 45 22Z" fill="url(#horn${id})" stroke="#2aa9c9" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M83 30 Q98 22 96 5 Q87 17 75 22Z" fill="url(#horn${id})" stroke="#2aa9c9" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="${shag(60, 50, 37, 33, 22, 0.13)}" fill="url(#fur${id})" stroke="${OUT}" stroke-width="1.6"/>
      <path d="${shag(60, 30, 12, 7, 8, 0.35, -0.4)}" fill="#fff" stroke="none"/>
      <ellipse cx="60" cy="56" rx="25.5" ry="20.5" fill="${SKIN}" stroke="${OUT}" stroke-width="1.3"/>
      <ellipse cx="38.5" cy="63" rx="5" ry="3" fill="#ff9fc0" opacity=".5"/>
      <ellipse cx="81.5" cy="63" rx="5" ry="3" fill="#ff9fc0" opacity=".5"/>
      <ellipse cx="60" cy="59.5" rx="3.8" ry="2.6" fill="#2a6f86"/>`;
  }

  window.frostySVG = function (mood = "happy") {
    const f = FACES[mood] || FACES.happy;
    const id = "f" + Math.random().toString(36).slice(2, 7);
    return `<svg viewBox="0 0 120 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Frosty the yeti">
      ${defs(id)}
      <ellipse cx="60" cy="128" rx="32" ry="4" fill="#001c26" opacity=".28"/>
      <g class="bob">
        <ellipse cx="44" cy="121" rx="12.5" ry="6.5" fill="${SKIN}" stroke="${OUT}" stroke-width="1.4"/>
        <ellipse cx="76" cy="121" rx="12.5" ry="6.5" fill="${SKIN}" stroke="${OUT}" stroke-width="1.4"/>
        <g class="arm-l"><path d="${shag(27, 95, 9.5, 19, 10, 0.2, 0.35)}" fill="url(#fur${id})" stroke="${OUT}" stroke-width="1.4"/></g>
        <g class="arm-r"><path d="${shag(93, 95, 9.5, 19, 10, 0.2, -0.35)}" fill="url(#fur${id})" stroke="${OUT}" stroke-width="1.4"/></g>
        <path d="${shag(60, 94, 33, 30, 20, 0.12)}" fill="url(#fur${id})" stroke="${OUT}" stroke-width="1.6"/>
        <ellipse cx="60" cy="99" rx="17" ry="15" fill="#f4fdff" opacity=".9"/>
        ${head(id)}
        <g fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round">${f.brows}</g>
        ${eyes(f.look)}
        ${f.mouth}
      </g>
      <g fill="#fff" opacity=".9">
        <path d="M104 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"><animate attributeName="opacity" values="0;1;0" dur="3.5s" repeatCount="indefinite"/></path>
        <path d="M12 52 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z"><animate attributeName="opacity" values="0;1;0" dur="4.2s" begin="1.6s" repeatCount="indefinite"/></path>
      </g>
    </svg>`;
  };

  window.frostyHead = function () {
    const id = "h" + Math.random().toString(36).slice(2, 7);
    return `<svg viewBox="18 2 84 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${defs(id)}${head(id)}
      <g fill="none" stroke="${NAVY}" stroke-width="3" stroke-linecap="round">${FACES.happy.brows}</g>
      ${[50, 70].map((x) => `<ellipse cx="${x}" cy="52" rx="7" ry="8" fill="#fff" stroke="${NAVY}" stroke-width="1.5"/><circle cx="${x}" cy="53" r="4.4" fill="${NAVY}"/>`).join("")}
      ${FACES.happy.mouth}
    </svg>`;
  };
})();
