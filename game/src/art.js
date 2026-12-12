// Original vector art for LANTERNDEEP, drawn as inline SVG from code:
// three keepers, twenty-seven creatures and a small icon set for cards.
// No image files anywhere in the game.
'use strict';

function svgWrap(inner, viewBox) {
  return '<svg viewBox="' + (viewBox || '0 0 200 200') + '" aria-hidden="true">' + inner + '</svg>';
}

function keeperArt(shape, c1, c2) {
  if (shape === 'wren') {
    return svgWrap(
      '<circle cx="100" cy="52" r="26" fill="#f2c79b"/>' +
      '<path d="M74 52 Q100 8 126 52 L118 40 Q100 26 82 40 Z" fill="#5a3421"/>' +
      '<path d="M62 190 L74 92 Q100 76 126 92 L138 190 Z" fill="' + c2 + '"/>' +
      '<path d="M74 92 Q100 108 126 92 L122 130 Q100 142 78 130 Z" fill="' + c1 + '"/>' +
      '<rect x="140" y="86" width="30" height="44" rx="6" fill="#3a2a18"/>' +
      '<rect x="146" y="94" width="18" height="28" rx="4" fill="#ffe9a8"/>' +
      '<circle cx="155" cy="108" r="8" fill="#ffb454"/>' +
      '<path d="M126 104 L142 100" stroke="#f2c79b" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="91" cy="52" r="3.4" fill="#26221f"/><circle cx="109" cy="52" r="3.4" fill="#26221f"/>' +
      '<path d="M92 64 Q100 69 108 64" stroke="#26221f" stroke-width="3" fill="none" stroke-linecap="round"/>');
  }
  if (shape === 'mirel') {
    return svgWrap(
      '<circle cx="100" cy="54" r="25" fill="#c98a5e"/>' +
      '<path d="M66 44 Q100 14 134 44 L128 30 Q100 18 72 30 Z" fill="#14324a"/>' +
      '<rect x="64" y="42" width="72" height="9" rx="4" fill="#14324a"/>' +
      '<circle cx="100" cy="30" r="7" fill="' + c1 + '"/>' +
      '<path d="M60 190 L72 94 Q100 78 128 94 L140 190 Z" fill="#17557a"/>' +
      '<path d="M72 94 L100 128 L128 94 L120 190 L80 190 Z" fill="' + c2 + '" opacity="0.85"/>' +
      '<path d="M128 100 L168 62" stroke="#dfe9f2" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M168 62 L178 48" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M70 108 Q46 128 40 156" stroke="' + c1 + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<circle cx="91" cy="54" r="3.4" fill="#1d1712"/><circle cx="109" cy="54" r="3.4" fill="#1d1712"/>' +
      '<path d="M92 67 Q101 63 109 67" stroke="#1d1712" stroke-width="3" fill="none" stroke-linecap="round"/>');
  }
  return svgWrap(
    '<circle cx="100" cy="56" r="26" fill="#e8d8c8"/>' +
    '<path d="M70 50 Q100 16 130 50 L124 34 Q100 22 76 34 Z" fill="#3d2b5c"/>' +
    '<path d="M58 190 L70 96 Q100 80 130 96 L142 190 Z" fill="#4a3577"/>' +
    '<path d="M70 96 Q100 112 130 96 L126 140 Q100 152 74 140 Z" fill="' + c1 + '" opacity="0.8"/>' +
    '<path d="M138 92 Q162 92 164 122 L170 140 L132 140 L138 122 Q140 92 138 92Z" fill="#c7a24b"/>' +
    '<circle cx="151" cy="148" r="8" fill="#8a6a35"/>' +
    '<path d="M128 106 L140 104" stroke="#e8d8c8" stroke-width="10" stroke-linecap="round"/>' +
    '<circle cx="91" cy="56" r="3.4" fill="#26221f"/><circle cx="109" cy="56" r="3.4" fill="#26221f"/>' +
    '<path d="M92 69 Q100 65 108 69" stroke="#26221f" stroke-width="3" fill="none" stroke-linecap="round"/>');
}

function eyes(x1, x2, y, r, pupil) {
  return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' +
    '<circle cx="' + x1 + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="' + (pupil || '#1d2430') + '"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="' + (pupil || '#1d2430') + '"/>';
}

function creatureArt(shape, c1, c2) {
  const body = {
    crab: '<ellipse cx="100" cy="118" rx="58" ry="40" fill="' + c1 + '"/>' +
      '<path d="M48 96 Q18 70 30 44 Q58 44 62 78Z" fill="' + c2 + '"/>' +
      '<path d="M152 96 Q182 70 170 44 Q142 44 138 78Z" fill="' + c2 + '"/>' +
      '<path d="M52 148 L28 172 M74 154 L60 182 M148 148 L172 172 M126 154 L140 182" stroke="' + c2 + '" stroke-width="9" stroke-linecap="round"/>' +
      eyes(82, 118, 96, 11) + '<path d="M84 130 Q100 140 116 130" stroke="#5c1f12" stroke-width="5" fill="none" stroke-linecap="round"/>',
    moth: '<ellipse cx="52" cy="92" rx="46" ry="30" fill="' + c1 + '" transform="rotate(-28 52 92)"/>' +
      '<ellipse cx="148" cy="92" rx="46" ry="30" fill="' + c1 + '" transform="rotate(28 148 92)"/>' +
      '<ellipse cx="58" cy="138" rx="34" ry="22" fill="' + c2 + '" transform="rotate(24 58 138)"/>' +
      '<ellipse cx="142" cy="138" rx="34" ry="22" fill="' + c2 + '" transform="rotate(-24 142 138)"/>' +
      '<ellipse cx="100" cy="118" rx="20" ry="48" fill="#6e5518"/>' +
      '<circle cx="52" cy="88" r="10" fill="#fff3c4"/><circle cx="148" cy="88" r="10" fill="#fff3c4"/>' +
      '<path d="M92 66 Q76 40 58 36 M108 66 Q124 40 142 36" stroke="#6e5518" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      eyes(92, 108, 82, 7),
    jelly: '<path d="M42 104 Q42 40 100 40 Q158 40 158 104 Q138 92 120 104 Q100 92 80 104 Q62 92 42 104Z" fill="' + c1 + '" opacity="0.92"/>' +
      '<path d="M62 108 Q54 146 66 178 M86 110 Q80 150 90 184 M112 110 Q118 150 108 184 M138 108 Q146 146 134 178" stroke="' + c2 + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<circle cx="76" cy="72" r="9" fill="#ffffff" opacity="0.55"/><circle cx="124" cy="64" r="6" fill="#ffffff" opacity="0.55"/>' +
      eyes(84, 116, 84, 9),
    goblin: '<circle cx="100" cy="88" r="42" fill="' + c1 + '"/>' +
      '<path d="M60 78 L22 58 L52 104Z M140 78 L178 58 L148 104Z" fill="' + c2 + '"/>' +
      '<path d="M66 190 L78 128 Q100 118 122 128 L134 190Z" fill="#5c4a2e"/>' +
      '<path d="M138 118 L172 84" stroke="#8a6a35" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M172 84 L186 66 M172 84 L188 88" stroke="#dfe9f2" stroke-width="6" stroke-linecap="round"/>' +
      eyes(84, 116, 84, 10, '#7a1f1f') + '<path d="M82 108 Q100 120 118 108 L112 118 L104 110 L96 118 L88 110Z" fill="#fff"/>',
    knight: '<path d="M64 52 Q100 30 136 52 L136 104 Q100 124 64 104Z" fill="' + c1 + '"/>' +
      '<rect x="78" y="70" width="44" height="10" rx="5" fill="#1d2430"/>' +
      '<path d="M100 30 Q116 8 140 14 Q122 26 112 42Z" fill="' + c2 + '"/>' +
      '<path d="M56 190 L68 124 Q100 110 132 124 L144 190Z" fill="' + c2 + '"/>' +
      '<path d="M68 124 L100 150 L132 124 L128 190 L72 190Z" fill="' + c1 + '" opacity="0.7"/>' +
      '<path d="M140 116 L176 74" stroke="#dfe9f2" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="52" cy="140" r="24" fill="' + c1 + '"/><circle cx="52" cy="140" r="13" fill="' + c2 + '"/>',
    gull: '<ellipse cx="100" cy="118" rx="44" ry="52" fill="' + c1 + '"/>' +
      '<circle cx="100" cy="62" r="30" fill="' + c1 + '"/>' +
      '<path d="M124 62 L162 74 L124 84Z" fill="#ffb454"/>' +
      '<path d="M62 104 Q26 122 34 160 Q58 150 68 128Z M138 104 Q174 122 166 160 Q142 150 132 128Z" fill="' + c2 + '"/>' +
      '<path d="M72 34 Q100 16 128 34 L122 24 Q100 14 78 24Z" fill="#26221f"/>' +
      '<circle cx="92" cy="60" r="5" fill="#1d2430"/><circle cx="112" cy="60" r="5" fill="#1d2430"/>' +
      '<path d="M84 186 L84 196 M116 186 L116 196" stroke="#ffb454" stroke-width="6" stroke-linecap="round"/>',
    eel: '<path d="M30 150 Q70 90 104 128 Q138 164 168 96" stroke="' + c1 + '" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 150 Q70 90 104 128 Q138 164 168 96" stroke="' + c2 + '" stroke-width="34" fill="none" stroke-linecap="round" stroke-dasharray="4 26" opacity="0.5"/>' +
      '<circle cx="168" cy="92" r="24" fill="' + c1 + '"/>' +
      '<path d="M186 96 L204 104 L186 112Z" fill="#fff"/>' +
      eyes(162, 178, 84, 7),
    rat: '<ellipse cx="98" cy="124" rx="56" ry="38" fill="' + c1 + '"/>' +
      '<circle cx="146" cy="104" r="28" fill="' + c1 + '"/>' +
      '<circle cx="132" cy="78" r="14" fill="' + c2 + '"/><circle cx="132" cy="78" r="7" fill="#f2b8c6"/>' +
      '<path d="M44 132 Q10 140 12 168" stroke="#f2b8c6" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M168 112 L192 118 L168 126Z" fill="#f2b8c6"/>' +
      '<circle cx="150" cy="100" r="6" fill="#1d1712"/>' +
      '<rect x="86" y="58" width="26" height="34" rx="6" fill="#c7a24b"/><circle cx="99" cy="98" r="7" fill="#8a6a35"/>',
    keeper: '<path d="M58 190 L70 92 Q100 74 130 92 L142 190Z" fill="' + c2 + '"/>' +
      '<circle cx="100" cy="58" r="28" fill="#e8d8c8"/>' +
      '<path d="M68 52 Q100 14 132 52 L124 34 Q100 22 76 34Z" fill="#3a2a18"/>' +
      '<rect x="142" y="70" width="36" height="54" rx="7" fill="#3a2a18"/>' +
      '<rect x="149" y="79" width="22" height="36" rx="5" fill="#ffe9a8"/>' +
      '<circle cx="160" cy="97" r="10" fill="' + c1 + '"/>' +
      '<path d="M70 104 Q44 128 40 160" stroke="' + c1 + '" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      eyes(90, 110, 56, 6, '#8a4b1f'),
    diver: '<circle cx="100" cy="72" r="44" fill="' + c1 + '"/>' +
      '<circle cx="100" cy="72" r="30" fill="#bfe8ff"/>' +
      '<circle cx="100" cy="76" r="17" fill="#7a9a8a"/>' +
      eyes(93, 107, 72, 5) +
      '<path d="M58 190 L68 122 Q100 110 132 122 L142 190Z" fill="' + c2 + '"/>' +
      '<rect x="140" y="96" width="20" height="58" rx="9" fill="#9fb4c7"/>' +
      '<circle cx="62" cy="52" r="6" fill="#fff" opacity="0.7"/><circle cx="50" cy="36" r="4" fill="#fff" opacity="0.6"/>',
    shark: '<path d="M18 118 Q70 66 140 84 Q186 96 196 118 Q186 142 140 154 Q70 172 18 118Z" fill="' + c1 + '"/>' +
      '<path d="M96 80 L118 44 L132 84Z" fill="' + c2 + '"/>' +
      '<path d="M22 118 L4 88 L34 104 L10 140Z" fill="' + c2 + '"/>' +
      '<path d="M140 128 Q168 128 188 118 Q168 142 140 140Z" fill="#fff"/>' +
      '<path d="M150 130 L156 142 L162 130 L168 142 L174 128" stroke="#fff" stroke-width="4" fill="none"/>' +
      '<circle cx="158" cy="104" r="7" fill="#1d2430"/>',
    golem: '<rect x="58" y="44" width="84" height="66" rx="16" fill="' + c1 + '"/>' +
      '<rect x="44" y="112" width="112" height="78" rx="18" fill="' + c2 + '"/>' +
      '<path d="M44 124 L14 168 M156 124 L186 168" stroke="' + c1 + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M100 112 L100 190 M66 150 L134 150" stroke="#1d2430" stroke-width="6" opacity="0.35"/>' +
      '<circle cx="100" cy="150" r="17" fill="#ffd166"/>' +
      eyes(82, 118, 76, 9, '#ffb454') +
      '<path d="M82 96 L118 96" stroke="#1d2430" stroke-width="7" stroke-linecap="round"/>',
    squid: '<path d="M56 96 Q56 34 100 30 Q144 34 144 96 Q122 84 100 96 Q78 84 56 96Z" fill="' + c1 + '"/>' +
      '<path d="M64 100 Q52 148 68 182 M88 102 Q84 152 94 188 M112 102 Q116 152 106 188 M136 100 Q148 148 132 182" stroke="' + c2 + '" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<circle cx="78" cy="60" r="8" fill="#fff" opacity="0.4"/><circle cx="122" cy="52" r="6" fill="#fff" opacity="0.4"/>' +
      eyes(84, 116, 80, 10),
    witch: '<path d="M100 16 L140 84 L60 84Z" fill="' + c2 + '"/>' +
      '<ellipse cx="100" cy="88" rx="54" ry="12" fill="' + c2 + '"/>' +
      '<circle cx="100" cy="108" r="27" fill="#b8e6c8"/>' +
      '<path d="M60 190 L72 140 Q100 128 128 140 L140 190Z" fill="' + c1 + '" opacity="0.85"/>' +
      '<path d="M132 132 L172 88" stroke="#5c4a2e" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="176" cy="84" r="11" fill="#a8ffd8"/>' +
      eyes(90, 110, 106, 6, '#147a5c'),
    siren: '<circle cx="100" cy="60" r="28" fill="#f2c7b8"/>' +
      '<path d="M70 58 Q66 118 84 140 L92 84Z M130 58 Q134 118 116 140 L108 84Z" fill="' + c2 + '"/>' +
      '<path d="M68 190 Q84 140 100 150 Q116 140 132 190 Q116 176 100 186 Q84 176 68 190Z" fill="' + c1 + '"/>' +
      '<path d="M74 128 Q100 112 126 128 L120 152 Q100 142 80 152Z" fill="' + c2 + '"/>' +
      '<circle cx="100" cy="34" r="8" fill="#ffe9a8"/>' +
      eyes(90, 110, 58, 6, '#a63d5c') +
      '<path d="M92 72 Q100 77 108 72" stroke="#a63d5c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    captain: '<circle cx="100" cy="70" r="34" fill="#e8c8a8"/>' +
      '<path d="M58 58 Q100 26 142 58 L134 42 Q100 28 66 42Z" fill="#26221f"/>' +
      '<rect x="54" y="56" width="92" height="10" rx="5" fill="#26221f"/>' +
      '<path d="M72 92 Q100 128 128 92 L120 140 Q100 152 80 140Z" fill="#8a97a5"/>' +
      '<path d="M54 190 L66 138 Q100 124 134 138 L146 190Z" fill="' + c2 + '"/>' +
      '<circle cx="66" cy="150" r="10" fill="' + c1 + '"/><circle cx="134" cy="156" r="12" fill="' + c1 + '"/><circle cx="100" cy="170" r="9" fill="' + c1 + '"/>' +
      eyes(88, 112, 68, 6),
    choir: '<circle cx="62" cy="82" r="34" fill="' + c1 + '" opacity="0.9"/>' +
      '<circle cx="138" cy="82" r="34" fill="' + c1 + '" opacity="0.9"/>' +
      '<circle cx="100" cy="64" r="40" fill="' + c1 + '"/>' +
      '<path d="M40 110 Q34 156 46 186 M78 116 Q72 160 82 190 M122 116 Q128 160 118 190 M160 110 Q166 156 154 186" stroke="' + c2 + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="76" rx="12" ry="16" fill="#1d2430"/>' +
      '<ellipse cx="62" cy="90" rx="8" ry="11" fill="#1d2430"/><ellipse cx="138" cy="90" rx="8" ry="11" fill="#1d2430"/>' +
      eyes(86, 114, 52, 7),
    angler: '<ellipse cx="104" cy="124" rx="64" ry="46" fill="' + c1 + '"/>' +
      '<path d="M44 124 L14 96 L30 124 L14 152Z" fill="' + c2 + '"/>' +
      '<path d="M96 84 Q92 44 128 34" stroke="' + c2 + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="134" cy="34" r="13" fill="#ffe9a8"/><circle cx="134" cy="34" r="22" fill="#ffe9a8" opacity="0.25"/>' +
      '<path d="M118 138 Q146 138 164 124 Q146 156 118 152Z" fill="#fff"/>' +
      '<path d="M128 140 L134 152 L140 140 L146 152 L152 138" stroke="#fff" stroke-width="4" fill="none"/>' +
      '<circle cx="140" cy="108" r="8" fill="#ffe9a8"/>',
    leviathan: '<path d="M16 132 Q60 70 124 84 Q178 96 192 124 Q172 158 116 162 Q54 166 16 132Z" fill="' + c1 + '"/>' +
      '<path d="M60 84 L84 40 L104 80Z M112 82 L140 46 L152 88Z" fill="' + c2 + '"/>' +
      '<path d="M20 132 L2 104 L30 116 L8 150Z" fill="' + c2 + '"/>' +
      '<circle cx="160" cy="112" r="8" fill="#fff"/><circle cx="160" cy="112" r="4" fill="#1d2430"/>' +
      '<path d="M142 140 Q166 140 184 128" stroke="#5c1f4d" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="84" cy="120" r="10" fill="#fff" opacity="0.35"/><circle cx="116" cy="132" r="7" fill="#fff" opacity="0.35"/>',
    whale: '<path d="M20 120 Q66 62 140 78 Q188 90 194 118 Q182 152 128 160 Q56 168 20 120Z" fill="' + c1 + '"/>' +
      '<path d="M24 118 L4 86 L36 102 L12 142Z" fill="' + c2 + '"/>' +
      '<circle cx="104" cy="116" r="30" fill="none" stroke="' + c2 + '" stroke-width="9"/>' +
      '<path d="M104 116 L104 94 M104 116 L122 126" stroke="' + c2 + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M120 72 Q124 44 104 34 M132 74 Q144 48 128 34" stroke="#a8e6ff" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="164" cy="106" r="7" fill="#1d2430"/>',
    warden: '<path d="M56 190 L66 88 Q100 62 134 88 L144 190Z" fill="' + c1 + '"/>' +
      '<path d="M66 88 Q100 40 134 88 Q118 74 100 88 Q82 74 66 88Z" fill="' + c2 + '"/>' +
      '<circle cx="100" cy="84" r="24" fill="#0d0f1c"/>' +
      '<circle cx="90" cy="82" r="5" fill="#a8e6ff"/><circle cx="110" cy="82" r="5" fill="#a8e6ff"/>' +
      '<path d="M140 110 L176 56" stroke="#8a97a5" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M176 56 L188 34 L182 66Z" fill="#dfe9f2"/>' +
      '<circle cx="100" cy="138" r="14" fill="#a8e6ff" opacity="0.85"/>',
    twin: '<rect x="34" y="62" width="52" height="84" rx="10" fill="#3a2a18"/>' +
      '<rect x="114" y="62" width="52" height="84" rx="10" fill="#3a2a18"/>' +
      '<rect x="43" y="74" width="34" height="58" rx="7" fill="#ffe9a8"/>' +
      '<rect x="123" y="74" width="34" height="58" rx="7" fill="#ffd6a8"/>' +
      '<circle cx="60" cy="103" r="13" fill="' + c1 + '"/><circle cx="140" cy="103" r="13" fill="' + c2 + '"/>' +
      '<path d="M60 62 Q60 34 100 34 Q140 34 140 62" stroke="#3a2a18" stroke-width="9" fill="none"/>' +
      '<path d="M48 146 L40 186 M72 146 L78 186 M128 146 L122 186 M152 146 L160 186" stroke="#3a2a18" stroke-width="10" stroke-linecap="round"/>' +
      eyes(52, 68, 98, 5, '#7a3520') + eyes(132, 148, 98, 5, '#7a3520'),
    mother: '<path d="M100 22 Q158 60 150 128 Q146 178 100 192 Q54 178 50 128 Q42 60 100 22Z" fill="' + c1 + '" opacity="0.95"/>' +
      '<path d="M52 120 Q22 150 30 188 M148 120 Q178 150 170 188 M74 168 Q66 192 78 200 M126 168 Q134 192 122 200" stroke="' + c2 + '" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<circle cx="100" cy="92" r="34" fill="#e8fbff"/>' +
      '<path d="M68 78 Q100 48 132 78 L124 58 Q100 42 76 58Z" fill="' + c2 + '"/>' +
      '<circle cx="100" cy="44" r="10" fill="#ffe9a8"/>' +
      eyes(88, 112, 90, 7, '#0f3d5c') +
      '<path d="M88 108 Q100 116 112 108" stroke="#0f3d5c" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="64" cy="140" r="9" fill="#fff" opacity="0.5"/><circle cx="138" cy="148" r="7" fill="#fff" opacity="0.5"/>',
  };
  return svgWrap(body[shape] || body.jelly);
}

const CARD_ICONS = {
  sword: '⚔', shield: '🛡', flame: '🔥', wave: '🌊', flare: '✨', salt: '🧂', venom: '☠',
  bell: '🔔', oil: '🫗', bulb: '💡', sun: '☀', foam: '🫧', gull: '🕊', net: '🕸', flag: '🚩',
  shell: '🐚', moon: '🌙', map: '🗺', harpoon: '🎯', lung: '🫁', axe: '🪓', eye: '👁',
  cannon: '💣', flask: '🧪', anchor: '⚓', lantern: '🏮', coin: '🪙', sail: '⛵', ink: '🦑',
  heart: '💚', crown: '👑',
};

function cardIcon(icon) {
  return CARD_ICONS[icon] || '✦';
}

function nodeIcon(type) {
  return { battle: '⚔', elite: '💀', boss: '👑', rest: '🔥', shop: '🛒', event: '❓', treasure: '🎁' }[type] || '•';
}

function nodeLabel(type) {
  return {
    battle: 'Battle', elite: 'Elite', boss: 'BOSS', rest: 'Campfire',
    shop: 'Shop', event: 'Mystery', treasure: 'Treasure',
  }[type] || type;
}
