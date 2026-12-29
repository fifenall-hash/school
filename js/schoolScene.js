/**
 * 새싹학교 1-1 — 등교 / 하교 애니메이션 학교 장면 렌더러
 * mode: 'idle' (첫 화면) | 'enter' (어린이 등교) | 'exit' (어린이 하교) | 'closed' (하교 완료)
 */

export function renderSchoolSceneSvg(mode = 'idle') {
  const isEvening = mode === 'exit' || mode === 'closed';
  const clockHand = isEvening
    ? `<line x1="400" y1="128" x2="408" y2="122" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
       <line x1="400" y1="128" x2="412" y2="132" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>`
    : `<line x1="400" y1="128" x2="391" y2="134" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
       <line x1="400" y1="128" x2="393" y2="117" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>`;

  return `
    <div class="school-scene-stage is-${mode}" aria-label="${isEvening ? '어린이들이 하교하는 학교 모습' : '어린이들이 등교하는 새싹초등학교'}">
      <svg viewBox="0 0 800 400" class="school-scene-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skyMorning" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7dd3fc"/>
            <stop offset="65%" stop-color="#e0f2fe"/>
            <stop offset="100%" stop-color="#fef9c3"/>
          </linearGradient>
          <linearGradient id="skyEvening" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#818cf8"/>
            <stop offset="48%" stop-color="#fda4af"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
          <linearGradient id="lawnGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#86efac"/>
            <stop offset="100%" stop-color="#4ade80"/>
          </linearGradient>
        </defs>

        <!-- Sky -->
        <rect x="0" y="0" width="800" height="400" rx="22" fill="url(#${isEvening ? 'skyEvening' : 'skyMorning'})"/>

        <!-- Sun -->
        <g class="scene-sun">
          <circle cx="${isEvening ? 660 : 120}" cy="${isEvening ? 115 : 82}" r="42" fill="${isEvening ? '#fb923c' : '#fde047'}" opacity="0.32"/>
          <circle cx="${isEvening ? 660 : 120}" cy="${isEvening ? 115 : 82}" r="28" fill="${isEvening ? '#f97316' : '#facc15'}"/>
        </g>

        <!-- Drifting Clouds -->
        <g class="scene-cloud cloud-a" fill="#ffffff" opacity="${isEvening ? '0.72' : '0.92'}">
          <circle cx="240" cy="72" r="22"/><circle cx="264" cy="64" r="26"/><circle cx="290" cy="72" r="20"/>
          <rect x="236" y="72" width="58" height="20" rx="10"/>
        </g>
        <g class="scene-cloud cloud-b" fill="#ffffff" opacity="${isEvening ? '0.68' : '0.88'}">
          <circle cx="560" cy="64" r="18"/><circle cx="582" cy="56" r="23"/><circle cx="606" cy="66" r="17"/>
          <rect x="556" y="64" width="54" height="17" rx="8"/>
        </g>

        <!-- Distant Soft Hills -->
        <path d="M0,260 Q180,195 380,248 T800,240 L800,400 L0,400 Z" fill="#a7f3d0"/>
        <path d="M0,275 Q260,240 520,268 T800,265 L800,400 L0,400 Z" fill="url(#lawnGrad)"/>

        <!-- Trees beside school -->
        <g>
          <rect x="92" y="218" width="18" height="54" rx="5" fill="#92400e"/>
          <circle cx="101" cy="196" r="36" fill="#22c55e"/>
          <circle cx="80" cy="212" r="26" fill="#16a34a"/>
          <circle cx="122" cy="212" r="26" fill="#16a34a"/>

          <rect x="690" y="220" width="18" height="52" rx="5" fill="#92400e"/>
          <circle cx="699" cy="198" r="36" fill="#22c55e"/>
          <circle cx="678" cy="214" r="26" fill="#16a34a"/>
          <circle cx="720" cy="214" r="26" fill="#16a34a"/>
        </g>

        <!-- Flagpole with Taegeukgi -->
        <g class="scene-flag">
          <rect x="625" y="102" width="5" height="168" rx="2.5" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
          <circle cx="627.5" cy="100" r="5" fill="#facc15"/>
          <g transform="translate(630,106)">
            <rect x="0" y="0" width="52" height="34" rx="3" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
            <g transform="translate(26,17) rotate(33.69) scale(0.24)">
              <circle r="36" fill="#0047a0"/>
              <path d="M-36,0 A36,36 0 0,1 36,0 A18,18 0 0,0 0,0 A18,18 0 0,1 -36,0 Z" fill="#cd2e3a"/>
            </g>
            <g stroke="#1e293b" stroke-width="1.4" stroke-linecap="round">
              <line x1="9" y1="8" x2="15" y2="5"/><line x1="10" y1="10.5" x2="16" y2="7.5"/>
              <line x1="37" y1="5" x2="43" y2="8"/><line x1="36" y1="7.5" x2="42" y2="10.5"/>
              <line x1="9" y1="26" x2="15" y2="29"/><line x1="37" y1="29" x2="43" y2="26"/>
            </g>
          </g>
        </g>

        <!-- School Building -->
        <g class="school-building">
          <!-- Main Body -->
          <rect x="195" y="155" width="410" height="122" rx="10" fill="#fffbeb" stroke="#e2e8f0" stroke-width="3"/>
          <!-- Roof -->
          <polygon points="175,160 625,160 595,120 205,120" fill="#fb7185" stroke="#e11d48" stroke-width="3" stroke-linejoin="round"/>
          <!-- Center Clock Tower Gable -->
          <rect x="330" y="128" width="140" height="149" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
          <polygon points="315,134 400,72 485,134" fill="#f43f5e" stroke="#be123c" stroke-width="3" stroke-linejoin="round"/>

          <!-- Clock Face -->
          <circle cx="400" cy="128" r="21" fill="#fefce8" stroke="#0284c7" stroke-width="3.5"/>
          ${clockHand}
          <circle cx="400" cy="128" r="2.8" fill="#0f172a"/>

          <!-- School Name Sign -->
          <rect x="344" y="158" width="112" height="24" rx="8" fill="#0ea5e9"/>
          <text x="400" y="175" text-anchor="middle" font-size="13.5" font-weight="900" fill="#ffffff">새싹초등학교</text>

          <!-- Classroom Windows Left -->
          <g fill="${isEvening ? '#fef08a' : '#bae6fd'}" stroke="#0284c7" stroke-width="2.5">
            <rect x="218" y="176" width="44" height="36" rx="6"/>
            <rect x="274" y="176" width="44" height="36" rx="6"/>
            <rect x="218" y="224" width="44" height="36" rx="6"/>
            <rect x="274" y="224" width="44" height="36" rx="6"/>
          </g>
          <!-- Classroom Windows Right -->
          <g fill="${isEvening ? '#fef08a' : '#bae6fd'}" stroke="#0284c7" stroke-width="2.5">
            <rect x="482" y="176" width="44" height="36" rx="6"/>
            <rect x="538" y="176" width="44" height="36" rx="6"/>
            <rect x="482" y="224" width="44" height="36" rx="6"/>
            <rect x="538" y="224" width="44" height="36" rx="6"/>
          </g>

          <!-- School Entrance Arch & Doors -->
          <rect x="364" y="198" width="72" height="79" rx="10" fill="#1e293b"/>
          <rect class="school-door door-left" x="366" y="200" width="34" height="77" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <rect class="school-door door-right" x="400" y="200" width="34" height="77" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <circle cx="394" cy="240" r="3" fill="#fef08a"/>
          <circle cx="406" cy="240" r="3" fill="#fef08a"/>
        </g>

        <!-- Stone Walkway from Gate to School Door -->
        <polygon points="362,277 438,277 500,400 300,400" fill="#fef3c7" stroke="#fde68a" stroke-width="3"/>

        <!-- Cute Spring Flowers -->
        <g>
          <circle cx="240" cy="325" r="7" fill="#f472b6"/><circle cx="240" cy="325" r="3" fill="#fde047"/>
          <circle cx="268" cy="348" r="6" fill="#fb923c"/><circle cx="268" cy="348" r="2.5" fill="#fef08a"/>
          <circle cx="552" cy="328" r="7" fill="#a78bfa"/><circle cx="552" cy="328" r="3" fill="#fde047"/>
          <circle cx="526" cy="352" r="6" fill="#f472b6"/><circle cx="526" cy="352" r="2.5" fill="#fef08a"/>
        </g>

        <!-- School Gate Pillars in Foreground -->
        <g>
          <rect x="242" y="318" width="26" height="82" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
          <rect x="236" y="310" width="38" height="12" rx="4" fill="#38bdf8"/>
          <rect x="532" y="318" width="26" height="82" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
          <rect x="526" y="310" width="38" height="12" rx="4" fill="#38bdf8"/>
        </g>

        <!-- 3 Animated Children (Hidden when 'closed') -->
        ${
          mode !== 'closed'
            ? `
        <g class="kids-group">
          <!-- Kid 1 (Left: Mint hoodie, Yellow backpack) -->
          <g class="kid-actor kid-1">
            <g class="kid-bob">
              <!-- Backpack -->
              <rect x="-20" y="-34" width="16" height="24" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>
              <!-- Legs -->
              <line x1="-5" y1="-8" x2="-9" y2="8" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round"/>
              <line x1="5" y1="-8" x2="9" y2="8" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round"/>
              <!-- Body -->
              <rect x="-13" y="-36" width="26" height="30" rx="10" fill="#34d399" stroke="#059669" stroke-width="2"/>
              <!-- Waving Arm -->
              <line x1="13" y1="-28" x2="24" y2="-40" stroke="#fde68a" stroke-width="6" stroke-linecap="round"/>
              <!-- Head -->
              <circle cx="0" cy="-50" r="17" fill="#ffedd5" stroke="#fdba74" stroke-width="2"/>
              <path d="M-16,-54 Q0,-72 16,-54 Z" fill="#1e293b"/>
              <circle cx="-5" cy="-50" r="2.2" fill="#0f172a"/><circle cx="5" cy="-50" r="2.2" fill="#0f172a"/>
              <path d="M-4,-43 Q0,-39 4,-43" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
            </g>
          </g>

          <!-- Kid 2 (Center: Coral dress/shirt, Sky backpack) -->
          <g class="kid-actor kid-2">
            <g class="kid-bob">
              <rect x="8" y="-35" width="16" height="24" rx="6" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
              <line x1="-5" y1="-8" x2="-8" y2="8" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
              <line x1="5" y1="-8" x2="8" y2="8" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
              <path d="M-14,-36 L14,-36 L17,-6 L-17,-6 Z" fill="#fb7185" stroke="#e11d48" stroke-width="2" stroke-linejoin="round"/>
              <line x1="-13" y1="-28" x2="-24" y2="-40" stroke="#ffedd5" stroke-width="6" stroke-linecap="round"/>
              <circle cx="0" cy="-51" r="17" fill="#ffedd5" stroke="#fdba74" stroke-width="2"/>
              <circle cx="-17" cy="-54" r="7" fill="#451a03"/><circle cx="17" cy="-54" r="7" fill="#451a03"/>
              <path d="M-16,-55 Q0,-73 16,-55 Z" fill="#451a03"/>
              <circle cx="-5" cy="-51" r="2.2" fill="#0f172a"/><circle cx="5" cy="-51" r="2.2" fill="#0f172a"/>
              <path d="M-4,-44 Q0,-40 4,-44" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
            </g>
          </g>

          <!-- Kid 3 (Right: Blue shirt, Red backpack) -->
          <g class="kid-actor kid-3">
            <g class="kid-bob">
              <rect x="6" y="-34" width="16" height="24" rx="6" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
              <line x1="-5" y1="-8" x2="-9" y2="8" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
              <line x1="5" y1="-8" x2="9" y2="8" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
              <rect x="-13" y="-36" width="26" height="30" rx="10" fill="#60a5fa" stroke="#2563eb" stroke-width="2"/>
              <line x1="13" y1="-26" x2="23" y2="-38" stroke="#ffedd5" stroke-width="6" stroke-linecap="round"/>
              <circle cx="0" cy="-50" r="17" fill="#ffedd5" stroke="#fdba74" stroke-width="2"/>
              <path d="M-16,-55 Q0,-71 16,-55 Z" fill="#334155"/>
              <!-- Cute Yellow Cap -->
              <path d="M-16,-57 Q0,-74 16,-57 Z" fill="#facc15"/>
              <rect x="-19" y="-59" width="22" height="5" rx="2.5" fill="#eab308"/>
              <circle cx="-5" cy="-50" r="2.2" fill="#0f172a"/><circle cx="5" cy="-50" r="2.2" fill="#0f172a"/>
              <path d="M-4,-43 Q0,-39 4,-43" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
            </g>
          </g>
        </g>`
            : ''
        }

        <!-- Floating Sparkles during Enter/Exit -->
        ${
          mode === 'enter' || mode === 'exit'
            ? `<g class="scene-sparkles">
                <text x="290" y="210" font-size="26">${mode === 'enter' ? '🎵' : '👋'}</text>
                <text x="495" y="198" font-size="26">${mode === 'enter' ? '✨' : '💛'}</text>
                <text x="400" y="190" font-size="24">${mode === 'enter' ? '🌱' : '🏠'}</text>
              </g>`
            : ''
        }
      </svg>
    </div>
  `;
}
