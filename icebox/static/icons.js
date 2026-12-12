// Chunky Win98-style desktop icons in the ICE palette. 48x48, dark outline, flat fills.
(function () {
  const O = `stroke="#0b2a3a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (body) => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  window.ICONS = {
    power: svg(`
      <rect x="9" y="12" width="26" height="30" rx="3" fill="#d6f1f8" ${O}/>
      <rect x="17" y="7" width="10" height="6" rx="1" fill="#8cf7ff" ${O}/>
      <rect x="13" y="26" width="18" height="12" fill="#19c37d" stroke="none"/>
      <path d="M24 16 L18 27 H23 L21 36 L29 23 H24 Z" fill="#ffe14d" ${O}/>
      <path d="M38 18 v8 M42 22 h-8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
    internet: svg(`
      <circle cx="24" cy="24" r="17" fill="#00d8ff" ${O}/>
      <path d="M10 18 Q16 14 19 19 Q22 24 17 27 Q13 30 15 36 M27 9 Q30 14 35 13 Q39 18 34 22 Q29 25 33 31 Q36 35 32 39" fill="#19c37d" ${O}/>
      <ellipse cx="24" cy="24" rx="7" ry="17" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>
      <path d="M7 24 H41" stroke="#fff" stroke-width="1.2" opacity=".6"/>`),
    lights: svg(`
      <path d="M24 6 C14 6 10 14 12 21 C13.5 26 18 28 18 33 H30 C30 28 34.5 26 36 21 C38 14 34 6 24 6Z" fill="#fff6a8" ${O}/>
      <path d="M20 20 Q24 26 28 20" fill="none" stroke="#e0a800" stroke-width="2"/>
      <rect x="18" y="33" width="12" height="4" fill="#cfd8dc" ${O}/>
      <rect x="19" y="37" width="10" height="4" fill="#cfd8dc" ${O}/>
      <path d="M21 44 H27" ${O}/>
      <path d="M6 10 L9 12 M42 10 L39 12 M4 22 H8 M44 22 H40" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
    message: svg(`
      <rect x="5" y="11" width="38" height="27" rx="2" fill="#fffff4" ${O}/>
      <path d="M5 13 L24 28 L43 13" fill="none" ${O}/>
      <path d="M5 38 L18 25 M43 38 L30 25" fill="none" stroke="#0b2a3a" stroke-width="1.5"/>
      <rect x="33" y="14" width="7" height="8" fill="#00d8ff" stroke="#0b2a3a" stroke-width="1.2"/>`),
    library: svg(`
      <path d="M6 10 Q15 7 24 11 V41 Q15 37 6 40Z" fill="#8cf7ff" ${O}/>
      <path d="M42 10 Q33 7 24 11 V41 Q33 37 42 40Z" fill="#d6f1f8" ${O}/>
      <path d="M10 17 Q15 15.5 20 17.5 M10 23 Q15 21.5 20 23.5 M28 17.5 Q33 15.5 38 17 M28 23.5 Q33 21.5 38 23" stroke="#006f8f" stroke-width="1.6" fill="none"/>
      <path d="M33 29 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z" fill="#fff" stroke="#006f8f" stroke-width="1"/>`),
    movies: svg(`
      <rect x="6" y="17" width="36" height="24" rx="2" fill="#24434f" ${O}/>
      <path d="M6 17 L9 8 L44 12 L42 17Z" fill="#fff" ${O}/>
      <path d="M14 9 L12 16 M22 10 L20 16.5 M30 11 L28 17 M38 11.6 L36.5 17" stroke="#0b2a3a" stroke-width="3"/>
      <path d="M20 23 L31 29 L20 35Z" fill="#00d8ff" ${O}/>`),
    help: svg(`
      <circle cx="24" cy="24" r="17" fill="#fff" ${O}/>
      <circle cx="24" cy="24" r="17" fill="none" stroke="#ff5d73" stroke-width="7" stroke-dasharray="13.35 13.35"/>
      <circle cx="24" cy="24" r="17" fill="none" ${O}/>
      <circle cx="24" cy="24" r="8.5" fill="#d6f1f8" ${O}/>
      <path d="M21 21.5 Q21 18 24.3 18 Q27.5 18 27.5 21 Q27.5 23 25 24 Q24 24.6 24 26.3 M24 29.4 V29.6" fill="none" stroke="#0b2a3a" stroke-width="2.2" stroke-linecap="round"/>`),
    drill: svg(`
      <g stroke="#fff" stroke-width="3" stroke-linecap="round">
        <path d="M24 5 V43 M7.5 14.5 L40.5 33.5 M7.5 33.5 L40.5 14.5"/>
        <path d="M24 11 L19 7 M24 11 L29 7 M24 37 L19 41 M24 37 L29 41"/>
      </g>
      <g stroke="#00a8cc" stroke-width="1.4" stroke-linecap="round">
        <path d="M24 5 V43 M7.5 14.5 L40.5 33.5 M7.5 33.5 L40.5 14.5"/>
      </g>
      <circle cx="24" cy="24" r="5" fill="#8cf7ff" ${O}/>`),
    ops: svg(`
      <rect x="5" y="8" width="38" height="28" rx="2" fill="#0b2a3a" ${O}/>
      <path d="M10 15 L15 19 L10 23 M18 25 H27" fill="none" stroke="#00d8ff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M17 36 L15 42 H33 L31 36" fill="#d6f1f8" ${O}/>`),
    phone: svg(`
      <rect x="13" y="4" width="22" height="40" rx="4" fill="#24434f" ${O}/>
      <rect x="16" y="9" width="16" height="25" fill="#8cf7ff" stroke="none"/>
      <circle cx="24" cy="39" r="2.2" fill="#d6f1f8"/>
      <path d="M19 15 H29 M19 20 H29 M19 25 H25" stroke="#006f8f" stroke-width="2" stroke-linecap="round"/>`),
    medical: svg(`
      <rect x="6" y="10" width="36" height="30" rx="4" fill="#fff" ${O}/>
      <path d="M18 6 H30 V10 H18Z" fill="#d6f1f8" ${O}/>
      <path d="M20 16 H28 V21 H33 V29 H28 V34 H20 V29 H15 V21 H20Z" fill="#ff5d73" ${O}/>`),
    weather: svg(`
      <path d="M14 30 Q6 30 7 23 Q8 17 15 18 Q17 10 25 10 Q34 10 35 19 Q42 19 42 25 Q42 30 36 30Z" fill="#d6f1f8" ${O}/>
      <path d="M24 30 L19 38 H24 L21 45 L30 35 H25 L28 30Z" fill="#ffe14d" ${O}/>
      <path d="M12 34 L10 39 M34 34 L32 39" stroke="#00d8ff" stroke-width="2.5" stroke-linecap="round"/>`),
    print: svg(`
      <rect x="13" y="5" width="22" height="13" fill="#fff" ${O}/>
      <rect x="5" y="17" width="38" height="18" rx="3" fill="#d6f1f8" ${O}/>
      <rect x="13" y="28" width="22" height="15" fill="#fff" ${O}/>
      <path d="M17 33 H31 M17 38 H27" stroke="#006f8f" stroke-width="2"/>
      <circle cx="37" cy="23" r="2" fill="#19c37d"/>`),
    water: svg(`
      <path d="M24 5 Q12 21 12 29 A12 12 0 0 0 36 29 Q36 21 24 5Z" fill="#00d8ff" ${O}/>
      <path d="M18 29 Q18 35 24 36" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
    tools: svg(`
      <path d="M30 6 A9 9 0 0 0 22 18 L7 33 A4 4 0 0 0 13 39 L28 24 A9 9 0 0 0 40 16 L34 18 L30 14 L32 8Z" fill="#cfd8dc" ${O}/>
      <path d="M30 30 L40 40" stroke="#ff5d73" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 30 L40 40" stroke="#0b2a3a" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>`),
    shelter: svg(`
      <path d="M5 24 L24 7 L43 24" fill="none" ${O} stroke-width="3"/>
      <path d="M10 22 V42 H38 V22 L24 10Z" fill="#d6f1f8" ${O}/>
      <rect x="20" y="29" width="8" height="13" fill="#006f8f" ${O}/>
      <path d="M10 22 L24 10 L38 22" fill="#8cf7ff" ${O}/>`),
    info: svg(`
      <circle cx="24" cy="24" r="17" fill="#00d8ff" ${O}/>
      <path d="M24 21 V33 M24 15 V15.3" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  };
})();
