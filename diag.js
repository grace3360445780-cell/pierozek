/* Pierożek — 도표 tab: mindmaps, tables and flowcharts linked to grammar units and sentences */
(function () {
  let P;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // "dom|u" → dom<b>u</b> (ending highlighted); **x** → bold
  const fm = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/([^\s/,(]*)\|([^\s/,)]+)/g, '$1<em>$2</em>');
  const G = window.GRAMMAR || { units: [] };
  const UT = Object.fromEntries(G.units.map(u => [u.id, u]));

  /* ---------- hand-drawn thumbnails (same line style as the mascot) ---------- */
  const O = '#4A3A2E', D = '#FFE8C4', D3 = '#E2B676', C = '#EE6A5E', GR = '#2F7D5D', GL = '#CFE8DA';
  const sw = `stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const TH = {
    mind: `<path d="M24 24L10 11M24 24L38 11M24 24L9 36M24 24L39 37" ${sw} fill="none"/>
      <circle cx="10" cy="11" r="5" fill="${C}" ${sw}/><circle cx="38" cy="11" r="5" fill="${GR}" ${sw}/>
      <circle cx="9" cy="36" r="5" fill="${GL}" ${sw}/><circle cx="39" cy="37" r="5" fill="${D3}" ${sw}/>
      <circle cx="24" cy="24" r="9" fill="${D}" ${sw}/><circle cx="21" cy="23" r="1.3" fill="${O}"/><circle cx="27" cy="23" r="1.3" fill="${O}"/>
      <path d="M22 26.5q2 1.8 4 0" ${sw} fill="none"/>`,
    table: `<rect x="7" y="9" width="34" height="30" rx="5" fill="#fff" ${sw}/>
      <path d="M7 14a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v4H7z" fill="${GR}" ${sw}/>
      <path d="M18 18v21M30 18v21M7 26h34M7 32.5h34" ${sw} fill="none"/>
      <rect x="20" y="28" width="8" height="3" rx="1.2" fill="${C}"/>`,
    flow: `<rect x="13" y="5" width="22" height="10" rx="4" fill="${D}" ${sw}/>
      <path d="M24 15v5" ${sw}/><path d="M24 20l8 6-8 6-8-6z" fill="${GL}" ${sw}/>
      <path d="M16 26H9v9M32 26h7v9" ${sw} fill="none"/><path d="M6.5 32.5L9 35.5l2.5-3M36.5 32.5L39 35.5l2.5-3" ${sw} fill="none"/>
      <rect x="3" y="36" width="12" height="8" rx="3" fill="${C}" ${sw}/><rect x="33" y="36" width="12" height="8" rx="3" fill="${GR}" ${sw}/>`,
    tree: `<path d="M24 12v8M12 20h24M12 20v6M24 20v6M36 20v6" ${sw} fill="none"/>
      <rect x="15" y="4" width="18" height="9" rx="4" fill="${GR}" ${sw}/>
      <rect x="5" y="26" width="13" height="8" rx="3" fill="${D}" ${sw}/><rect x="17.5" y="26" width="13" height="8" rx="3" fill="${GL}" ${sw}/><rect x="30" y="26" width="13" height="8" rx="3" fill="${C}" ${sw}/>
      <path d="M11.5 34v5M24 34v5M36.5 34v5" ${sw}/><circle cx="11.5" cy="41" r="2.2" fill="${D3}" ${sw}/><circle cx="24" cy="41" r="2.2" fill="${D3}" ${sw}/><circle cx="36.5" cy="41" r="2.2" fill="${D3}" ${sw}/>`,
  };
  const thumb = (k, s = 46) => `<span class="art" aria-hidden="true"><svg width="${s}" height="${s}" viewBox="0 0 48 48">${TH[k] || ''}</svg></span>`;

  /* ---------- content ---------- */
  const CASES = {
    root: '7격', sub: '질문어로 격을 찾아요',
    kids: [
      { t: '주격', s: 'Mianownik · kto? co?', go: 'gunit/g01', items: ['문장의 주어: **Ania** pracuje.', '사전에 나오는 기본형', 'To jest… 뒤: To jest **mój brat**.'] },
      { t: '소유격', s: 'Dopełniacz · kogo? czego?', go: 'gunit/g03', items: ['부정문의 목적어: Nie mam **kawy**.', '수량·5 이상: dużo **czasu**, pięć **lat**', '소유: dom **brata**', '전치사 do, z, od, bez, dla, u, obok'] },
      { t: '여격', s: 'Celownik · komu? czemu?', go: 'gunit/g06', items: ['~에게: Daję **mamie** kwiaty.', 'pomagać, dziękować, podobać się', '전치사 dzięki, przeciwko'] },
      { t: '목적격', s: 'Biernik · kogo? co?', go: 'gunit/g02', items: ['직접 목적어: Mam **kawę**.', '방향 na / w: Idę **na pocztę**.', '전치사 przez, za (감사), po (가지러)'] },
      { t: '기구격', s: 'Narzędnik · kim? czym?', go: 'gunit/g05', items: ['수단: jadę **autobusem**', 'być + 직업: Jestem **studentką**.', '함께 z: z **bratem**', '위치 nad, pod, przed, za, między'] },
      { t: '장소격', s: 'Miejscownik · o kim? o czym?', go: 'gunit/g04', items: ['항상 전치사와 함께', '장소 w, na: w **szkole**, na **poczcie**', '주제 o: mówię o **pracy**', 'przy, po: po **pracy**'] },
      { t: '호격', s: 'Wołacz · 부를 때', go: 'gunit/g07', items: ['**Mamo**! **Kasiu**!', '격식: Panie **profesorze**', '이메일 첫 줄: Szanowna Pani…'] },
    ],
  };

  const DIAGS = [
    { id: 'cases', th: 'mind', t: '7격 마인드맵', d: '격마다 질문어 · 쓰임 · 대표 전치사', lv: 'A1–A2', units: ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07'],
      blocks: [{ type: 'mind', m: CASES }] },
    { id: 'noun', th: 'table', t: '명사 격변화', d: '성 · 수에 따라 바뀌는 어미', lv: 'A1–B1', units: ['g02', 'g03', 'g04', 'g05', 'g06', 'g10', 'g11'],
      blocks: [
        { type: 'table', cap: '단수', head: ['격', '남성 사물', '남성 사람', '여성', '중성'], rows: [
          ['주격', 'dom', 'student', 'kobiet|a', 'okn|o'],
          ['소유격', 'dom|u', 'student|a', 'kobiet|y', 'okn|a'],
          ['여격', 'dom|owi', 'student|owi', 'kobie|cie', 'okn|u'],
          ['목적격', 'dom', 'student|a', 'kobiet|ę', 'okn|o'],
          ['기구격', 'dom|em', 'student|em', 'kobiet|ą', 'okn|em'],
          ['장소격', 'dom|u', 'studen|cie', 'kobie|cie', 'okn|ie'],
          ['호격', 'dom|u', 'studen|cie', 'kobiet|o', 'okn|o'],
        ] },
        { type: 'table', cap: '복수', head: ['격', '남성 사람', '그 밖의 남성 · 여성', '중성'], rows: [
          ['주격', 'studen|ci', 'dom|y, kobiet|y', 'okn|a'],
          ['소유격', 'student|ów', 'dom|ów, kobiet', 'okien'],
          ['여격', 'student|om', 'dom|om, kobiet|om', 'okn|om'],
          ['목적격', 'student|ów', 'dom|y, kobiet|y', 'okn|a'],
          ['기구격', 'student|ami', 'dom|ami, kobiet|ami', 'okn|ami'],
          ['장소격', 'student|ach', 'dom|ach, kobiet|ach', 'okn|ach'],
        ] },
        { type: 'note', items: ['남성 명사는 **생물(사람·동물)이면 목적격 = 소유격**: widzę student**a**, mam kot**a**.', '복수 여격 **-om**, 기구격 **-ami**, 장소격 **-ach**는 성과 상관없이 같아요.', '-k · -g · -ch로 끝나는 남성·중성은 장소격 **-u**: w park**u**, na dach**u**.', '-ca, -ja, -nia처럼 부드러운 여성 명사는 소유격·여격·장소격이 **-i / -y**: ulic**y**, kuchn**i**.'] },
      ] },
    { id: 'adj', th: 'table', t: '형용사 어미', d: '명사의 성 · 수 · 격에 맞추는 끝', lv: 'A2', units: ['g01', 'g09'],
      blocks: [
        { type: 'table', head: ['격', '남성', '여성', '중성', '복수 (남성 사람)', '복수 (나머지)'], rows: [
          ['주격', 'now|y', 'now|a', 'now|e', 'no|wi', 'now|e'],
          ['소유격', 'now|ego', 'now|ej', 'now|ego', 'now|ych', 'now|ych'],
          ['여격', 'now|emu', 'now|ej', 'now|emu', 'now|ym', 'now|ym'],
          ['목적격', 'now|y / now|ego', 'now|ą', 'now|e', 'now|ych', 'now|e'],
          ['기구격', 'now|ym', 'now|ą', 'now|ym', 'now|ymi', 'now|ymi'],
          ['장소격', 'now|ym', 'now|ej', 'now|ym', 'now|ych', 'now|ych'],
        ] },
        { type: 'note', items: ['남성 목적격은 사물이면 **nowy** dom, 사람·동물이면 **nowego** kolegę.', '-k · -g 어간은 y 대신 **i**: polsk**i**, polsk**iego**, polsk**ie**.', '여성은 주격 -a, 목적격·기구격 -ą, 나머지는 모두 **-ej**.'] },
      ] },
    { id: 'pron', th: 'table', t: '인칭대명사의 격', d: 'mnie, go, jej, z nim…', lv: 'A2', units: ['g08'],
      blocks: [
        { type: 'table', head: ['주격', '소유격', '여격', '목적격', '기구격', '장소격'], rows: [
          ['ja', 'mnie', 'mi / mnie', 'mnie', 'mną', 'mnie'],
          ['ty', 'cię / ciebie', 'ci / tobie', 'cię / ciebie', 'tobą', 'tobie'],
          ['on', 'go / jego / niego', 'mu / jemu / niemu', 'go / jego / niego', 'nim', 'nim'],
          ['ona', 'jej / niej', 'jej / niej', 'ją / nią', 'nią', 'niej'],
          ['ono', 'go / jego / niego', 'mu / jemu / niemu', 'je / nie', 'nim', 'nim'],
          ['my', 'nas', 'nam', 'nas', 'nami', 'nas'],
          ['wy', 'was', 'wam', 'was', 'wami', 'was'],
          ['oni', 'ich / nich', 'im / nim', 'ich / nich', 'nimi', 'nich'],
          ['one', 'ich / nich', 'im / nim', 'je / nie', 'nimi', 'nich'],
        ] },
        { type: 'note', items: ['**짧은 꼴**(mi, ci, go, mu)이 기본: Daj **mi** to. Znam **go**.', '**긴 꼴**은 강조하거나 문장 맨 앞: **Jego** znam, a **ją** nie.', '전치사 뒤에서는 **n-** 꼴: do **niego**, z **nią**, o **nich**.', '장소격은 늘 전치사와 함께: o mnie, o tobie, o nim.'] },
      ] },
    { id: 'conj', th: 'table', t: '현재 시제 활용 그룹', d: '-am / -em / -ę / -uję 다섯 가지 모양', lv: 'A1', units: ['g20'],
      blocks: [
        { type: 'table', head: ['', 'czytać', 'umieć', 'mówić', 'pisać', 'pracować'], rows: [
          ['ja', 'czyt|am', 'umi|em', 'mówi|ę', 'pisz|ę', 'prac|uję'],
          ['ty', 'czyt|asz', 'umi|esz', 'mów|isz', 'pisz|esz', 'prac|ujesz'],
          ['on / ona', 'czyt|a', 'umi|e', 'mów|i', 'pisz|e', 'prac|uje'],
          ['my', 'czyt|amy', 'umi|emy', 'mów|imy', 'pisz|emy', 'prac|ujemy'],
          ['wy', 'czyt|acie', 'umi|ecie', 'mów|icie', 'pisz|ecie', 'prac|ujecie'],
          ['oni / one', 'czyt|ają', 'umi|eją', 'mówi|ą', 'pisz|ą', 'prac|ują'],
        ] },
        { type: 'note', items: ['**ja와 ty 꼴**만 알면 나머지가 보여요: ty 어미에서 -sz를 빼면 on, +my, +cie.', '-ować 동사는 거의 모두 **-uję**: pracować, studiować, kupować.', '불규칙: **być** jestem, jesteś, jest, jesteśmy, jesteście, są · **jeść** jem, jesz, je, jemy, jecie, jedzą · **iść** idę, idziesz, idzie, idziemy, idziecie, idą'] },
      ] },
    { id: 'past', th: 'table', t: '과거 시제 어미', d: '-ć를 빼고 -ł- + 인칭 어미', lv: 'A1', units: ['g21'],
      blocks: [
        { type: 'table', cap: '단수', head: ['', '남성', '여성', '중성'], rows: [
          ['ja', 'był|em', 'był|am', '—'],
          ['ty', 'był|eś', 'był|aś', '—'],
          ['on / ona / ono', 'był', 'był|a', 'był|o'],
        ] },
        { type: 'table', cap: '복수', head: ['', '남성 사람이 섞이면', '그 밖 (여성·사물)'], rows: [
          ['my', 'byl|iśmy', 'był|yśmy'],
          ['wy', 'byl|iście', 'był|yście'],
          ['oni / one', 'byl|i', 'był|y'],
        ] },
        { type: 'note', items: ['만드는 법: być → by**ć** 빼고 → był + 어미. robić → robił**am**, czytać → czytali.', '남성 사람 복수는 **ł → l**: byli, robili, czytali.', '자주 쓰는 불규칙: iść → **szedł, szła, szli** · jeść → **jadł, jedli** · móc → **mógł, mogła** · mieć → **miał, mieli** · chcieć → **chciał, chcieli**'] },
      ] },
    { id: 'aspect', th: 'flow', t: '상(相) 고르기', d: '완료상 / 불완료상, 질문 두 개로', lv: 'A2–B1', units: ['g23', 'g24', 'g22'],
      blocks: [
        { type: 'flow', steps: [
          { q: '지금 이 순간(현재)의 일인가요?', yes: { t: '불완료상', c: 'sec', ex: 'Teraz **piszę** list.', n: '완료상에는 현재가 없어요. napiszę는 “쓸게요”(미래) 뜻.' } },
          { q: '한 번의 동작을 끝냈거나, 결과가 중요한가요?', yes: { t: '완료상', c: 'pri', ex: 'Wczoraj **napisałam** list. Jutro to **zrobię**.', n: '과거·미래에서 “다 했다 / 해낼 것이다”.' } },
        ], end: { t: '불완료상', c: 'sec', ex: 'Często **pisałam** listy. **Pisałam** cały wieczór.', n: '반복 · 습관 · 과정 · 얼마나 오래 했는지.' } },
        { type: 'note', items: ['부정 명령은 보통 **불완료상**: Nie **otwieraj** okna!', 'zacząć · skończyć · przestać 뒤에는 **불완료상 부정사**: Skończyłem **czytać**.', '완료상 명령은 한 번의 부탁: **Otwórz** okno, proszę.', '불완료상 미래는 będę + 부정사: **Będę pisać** wieczorem.'] },
      ] },
    { id: 'num', th: 'flow', t: '숫자 + 명사', d: '1 / 2–4 / 5 이상, 끝자리로 정해요', lv: 'A2', units: ['g15', 'g16'],
      blocks: [
        { type: 'flow', steps: [
          { q: '숫자가 1인가요?', yes: { t: '단수 주격', c: 'sec', ex: '**jeden** rok, **jedna** kawa, **jedno** piwo', n: 'jeden은 명사의 성에 맞춰요.' } },
          { q: '끝자리가 2 · 3 · 4인가요? (12 · 13 · 14는 빼고)', yes: { t: '복수 주격 + 동사 복수', c: 'sec', ex: 'dwa **lata**, trzy **kawy**, 24 **lata**. **Są** dwa koty.', n: '' } },
        ], end: { t: '복수 소유격 + 동사 단수', c: 'pri', ex: 'pięć **lat**, 12 **kaw**, sto **złotych**. **Jest** pięć kotów.', n: '과거형은 중성: **Było** pięć kotów.' } },
        { type: 'note', items: ['남성 사람은 따로: **dwaj** studenci / **dwóch** studentów, **pięciu** studentów.', '아이 · 짝 · 묶음에는 집합수사: **dwoje** dzieci, **troje** drzwi.', '“몇”은 ile + 소유격: **Ile** masz **lat**?'] },
      ] },
    { id: 'motion', th: 'table', t: '이동 동사와 접두사', d: 'iść / chodzić, przy- · wy- · do-…', lv: 'A2–B1', units: ['g26', 'g27'],
      blocks: [
        { type: 'table', cap: '지금 한 방향 ↔ 여러 번 · 왔다 갔다', head: ['', '한 방향 · 지금', '반복 · 습관'], rows: [
          ['걸어서', 'iść', 'chodzić'],
          ['타고', 'jechać', 'jeździć'],
          ['날아서', 'lecieć', 'latać'],
          ['헤엄쳐서 · 배로', 'płynąć', 'pływać'],
          ['들고 걸어서', 'nieść', 'nosić'],
          ['태우고 · 실어서', 'wieźć', 'wozić'],
        ] },
        { type: 'note', items: ['**Idę** do pracy. 지금 가는 중 · **Chodzę** na siłownię. 헬스장에 다녀요.', '**Jadę** do Krakowa. 지금 가는 길 · Często **jeżdżę** do Krakowa.'] },
        { type: 'table', cap: '접두사를 붙이면 완료상', head: ['접두사', '뜻', '걸어서', '타고'], rows: [
          ['po-', '출발해 가다', 'pójść', 'pojechać'],
          ['przy-', '도착하다', 'przyjść', 'przyjechać'],
          ['wy-', '나가다 · 떠나다', 'wyjść', 'wyjechać'],
          ['w(e)-', '들어가다', 'wejść', 'wjechać'],
          ['do-', '~까지 닿다', 'dojść', 'dojechać'],
          ['od-', '멀어지다', 'odejść', 'odjechać'],
          ['prze-', '건너다 · 지나다', 'przejść', 'przejechać'],
          ['z(e)-', '내려가다', 'zejść', 'zjechać'],
          ['ob-', '돌아가다 · 둘러보다', 'obejść', 'objechać'],
        ] },
        { type: 'note', items: ['불완료상 짝은 **-chodzić / -jeżdżać**: przychodzić, wychodzić, przyjeżdżać, wyjeżdżać.', 'iść에 접두사가 붙으면 **-jść**: przyjść, wyjść, dojść.'] },
      ] },
    { id: 'prep', th: 'mind', t: '전치사 × 격 지도', d: '어떤 전치사가 어떤 격을 부르나', lv: 'A1–B1', units: ['g12', 'g13', 'g14'],
      blocks: [
        { type: 'mind', m: { root: '전치사', sub: '뒤에 오는 격', kids: [
          { t: '소유격', s: 'kogo? czego?', go: 'gunit/g03', chips: ['do', 'z (~에서)', 'od', 'bez', 'dla', 'u', 'obok', 'koło', 'podczas', 'według', 'zamiast', 'oprócz', 'mimo'] },
          { t: '여격', s: 'komu? czemu?', go: 'gunit/g06', chips: ['dzięki', 'przeciwko', 'wbrew'] },
          { t: '목적격', s: 'kogo? co?', go: 'gunit/g02', chips: ['przez', 'na (방향)', 'w (방향)', 'za (감사 · 대신)', 'po (가지러)', 'o (부탁)'] },
          { t: '기구격', s: 'kim? czym?', go: 'gunit/g05', chips: ['z (함께)', 'nad', 'pod', 'przed', 'za (뒤에)', 'między'] },
          { t: '장소격', s: 'o kim? o czym?', go: 'gunit/g04', chips: ['w', 'na', 'o (~에 대해)', 'przy', 'po (~후에)'] },
        ] } },
        { type: 'table', cap: '어디에 · 어디로 · 어디에서', head: ['', '어디에 gdzie?', '어디로 dokąd?', '어디에서 skąd?'], rows: [
          ['건물 · 도시', 'w szkol|e', 'do szkoł|y', 'ze szkoł|y'],
          ['행사 · 열린 곳', 'na poczc|ie', 'na poczt|ę', 'z poczt|y'],
          ['사람', 'u lekarz|a', 'do lekarz|a', 'od lekarz|a'],
        ] },
        { type: 'note', items: ['**두 격을 쓰는 전치사**: 멈춰 있으면 장소격·기구격, 움직여 가면 목적격.', 'w · na: w domu (장소격) ↔ na pocztę (목적격) · z: z domu (소유격) ↔ z bratem (기구격)', 'nad · pod · przed · za · między: 위치는 기구격 (pod stołem), 그리로 가면 목적격 (pod stół).'] },
      ] },
  ];

  /* ---------- mindmaps built from app data ---------- */
  const GROUPS = [
    ['명사 · 전치사 · 숫자', 1, [['격', ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07']], ['형용사 · 복수', ['g09', 'g10', 'g11']], ['대명사', ['g08', 'g18', 'g19']], ['전치사 · 장소', ['g12', 'g13', 'g14']], ['숫자', ['g15', 'g16']], ['연결 · 시간', ['g17', 'g1t']]]],
    ['동사', 2, [['시제', ['g20', 'g21', 'g22']], ['상(相)', ['g23', 'g24']], ['명령 · 조동사', ['g25', 'g29']], ['이동 · się', ['g26', 'g27', 'g28']]]],
    ['B2 핵심 문법', 3, [['복문', ['g30', 'g31', 'g38', 'g39']], ['형태 바꾸기', ['g32', 'g33', 'g34', 'g35', 'g36']], ['비교 · 격 지배', ['g37', 'g40']]]],
  ];
  function gramMap() {
    const gs = window.__gram && window.__gram.g ? window.__gram.g() : null;
    const seen = new Set();
    const kids = GROUPS.map(([t, st, subs]) => ({
      t: `${st}단계 · ${t}`, go: 'grammar',
      kids: subs.map(([st2, ids]) => ({ t: st2, units: ids.filter(id => UT[id] && !seen.has(id) && seen.add(id)).map(id => ({ id, done: !!(gs && gs.u && gs.u[id] && gs.u[id].sess) })) })),
    }));
    // any unit not placed above still shows up
    const rest = G.units.filter(u => !seen.has(u.id));
    if (rest.length) kids.push({ t: '그 밖', kids: [{ t: '', units: rest.map(u => ({ id: u.id })) }] });
    return { root: '폴란드어 문법', sub: `${G.units.length}단원 · 누르면 단원으로`, kids };
  }
  const SITU = [
    ['생활 · 체류', ['행정 · 체류', '집 계약 · 고장', '택배 · 온라인', '병원 · 응급']],
    ['밖에서', ['교통 심화', '식당 심화']],
    ['사람 사이', ['사교 · 예의', '친구 사이 · 구어', '전화 · 메시지', '명절 · 문화']],
    ['일 · 말하기', ['취업 · 직장', 'B2 말하기 주제']],
  ];
  const LVN = ['A1', 'A2', 'B1', 'B2', '기능어'];
  function sentMap() {
    const SN = (window.SENTENCES && window.SENTENCES.items) || [];
    const tagOf = x => (x[6] ? (x[6] === 1 ? '친구 사이 · 구어' : x[6]) : '');
    const cnt = {}, lvc = {};
    SN.forEach(x => { const t = tagOf(x); if (t) cnt[t] = (cnt[t] || 0) + 1; else lvc[x[3]] = (lvc[x[3]] || 0) + 1; });
    const used = new Set(SITU.flatMap(s => s[1]));
    const extra = Object.keys(cnt).filter(t => !used.has(t));
    const kids = [{ t: '기본 문장', s: '레벨별 일상 문장', sents: Object.keys(lvc).sort().map(l => ({ lv: +l, t: LVN[l], n: lvc[l] })) }]
      .concat(SITU.map(([t, tags]) => ({ t, sents: tags.filter(x => cnt[x]).map(x => ({ tag: x, t: x, n: cnt[x] })) })))
      .concat(extra.length ? [{ t: '그 밖', sents: extra.map(x => ({ tag: x, t: x, n: cnt[x] })) }] : []);
    return { root: '문장', sub: `${SN.length}개 · 상황별로 찾아보기`, kids };
  }
  const MAPS = [
    { id: 'gmap', th: 'tree', t: '문법 전체 지도', d: '3단계 · 주제별로 묶은 모든 단원', lv: 'A1–B2', units: [], blocks: () => [{ type: 'mind', m: gramMap() }] },
    { id: 'smap', th: 'mind', t: '상황별 문장 지도', d: '생활 · 사람 · 일, 상황마다 문장 모아 보기', lv: 'A1–B2', units: [], blocks: () => [{ type: 'mind', m: sentMap() }] },
  ];
  const ALL = [...MAPS, ...DIAGS];
  const BY = Object.fromEntries(ALL.map(d => [d.id, d]));

  /* ---------- renderers ---------- */
  const tableH = b => `${b.cap ? `<div class="dcap">${esc(b.cap)}</div>` : ''}<div class="gtw"><table class="gtab dtab ${b.head.length >= 5 ? 'wide' : ''}">
      <tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>
      ${b.rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${cell(x)}</td>` : `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div><div class="dswipe">옆으로 밀어서 더 보기 →</div>`;
  // keep each form on one line; break only between forms (" / ", ", ")
  const cell = x => x.split(/(\s*[\/,]\s*)/).map((p, i) => i % 2 ? esc(p) : `<span class="nw">${fm(p)}</span>`).join('');
  const noteH = b => `<ul class="dnote">${b.items.map(x => `<li>${fm(x)}</li>`).join('')}</ul>`;
  const leafH = (l, lab) => `<div class="dleaf ${l.c}">${lab ? `<span class="dlab">${lab}</span>` : ''}<b>${esc(l.t)}</b>${l.ex ? `<div class="dex">${fm(l.ex)}</div>` : ''}${l.n ? `<div class="dn">${fm(l.n)}</div>` : ''}</div>`;
  const flowH = b => `<div class="dflow">${b.steps.map(s => `
      <div class="dstep"><div class="dq">${esc(s.q)}</div>
        <div class="dyes"><span class="darr">예 →</span>${leafH(s.yes)}</div></div>
      <div class="ddown">아니오 ↓</div>`).join('')}${leafH(b.end)}</div>`;
  function nodeH(n, depth) {
    const chips = n.chips ? `<div class="mchips">${n.chips.map(c => `<span class="mchip">${esc(c)}</span>`).join('')}</div>` : '';
    const items = n.items ? `<ul class="mitems">${n.items.map(x => `<li>${fm(x)}</li>`).join('')}</ul>` : '';
    const units = n.units ? `<div class="mchips">${n.units.map(u => `<button class="mchip go ${u.done ? 'done' : ''}" data-go="gunit/${u.id}">${u.done ? P.I.check : ''}${esc(UT[u.id].t)}<i>${UT[u.id].lv}</i></button>`).join('')}</div>` : '';
    const sents = n.sents ? `<div class="mchips">${n.sents.map(s => `<button class="mchip go" ${s.tag ? `data-dsent="${esc(s.tag)}"` : `data-dslv="${s.lv}"`}>${esc(s.t)}<i>${s.n}</i></button>`).join('')}</div>` : '';
    const kids = n.kids ? `<div class="mlist">${n.kids.map(k => nodeH(k, depth + 1)).join('')}</div>` : '';
    const title = n.t ? `<div class="mhead"><b>${esc(n.t)}</b>${n.s ? `<span>${esc(n.s)}</span>` : ''}${n.go && depth === 1 ? `<button class="mgo" data-go="${n.go}">단원 ›</button>` : ''}</div>` : '';
    return `<div class="mnode d${depth}">${title}${items}${chips}${units}${sents}${kids}</div>`;
  }
  const mindH = b => `<div class="mind"><div class="mroot"><b>${esc(b.m.root)}</b>${b.m.sub ? `<span>${esc(b.m.sub)}</span>` : ''}</div>
      <div class="mlist top">${b.m.kids.map(k => nodeH(k, 1)).join('')}</div></div>`;
  const blockH = b => ({ table: tableH, note: noteH, flow: flowH, mind: mindH }[b.type] || (() => ''))(b);

  const tileH = d => `<button class="card tile dtile" data-go="dg/${d.id}">${thumb(d.th)}
      <span class="tt"><b>${esc(d.t)}</b><span>${esc(d.d)}</span></span><span class="tag">${esc(d.lv)}</span></button>`;
  function renderList() {
    P.setNav('diag');
    P.app.innerHTML = `${P.head('도표', `마인드맵 ${MAPS.length + 2} · 표와 흐름도 ${DIAGS.length - 2}`)}
      <div class="shead">마인드맵</div>
      <div class="tiles">${[...MAPS, BY.cases, BY.prep].map(tileH).join('')}</div>
      <div class="shead">표와 흐름도</div>
      <div class="tiles">${DIAGS.filter(d => d.id !== 'cases' && d.id !== 'prep').map(tileH).join('')}</div>`;
  }
  function renderOne(args) {
    P.setNav(null);
    const d = BY[args[0]];
    if (!d) return P.go('diag');
    const blocks = typeof d.blocks === 'function' ? d.blocks() : d.blocks;
    const rel = d.units.filter(id => UT[id]);
    P.app.innerHTML = `
      <div class="sbar"><button class="iconbtn" data-act="back" aria-label="뒤로">${P.I.back}</button><h2 style="flex:1">${esc(d.t)}</h2><span class="tag">${esc(d.lv)}</span></div>
      <section class="card dcard">${blocks.map(blockH).join('')}</section>
      ${rel.length ? `<section class="card"><h2 style="margin-bottom:10px">관련 문법 단원</h2><div class="mchips">${rel.map(id => `<button class="mchip go" data-go="gunit/${id}">${esc(UT[id].t)}<i>${UT[id].lv}</i></button>`).join('')}</div></section>` : ''}`;
    markWide();
  }

  const markWide = () => document.querySelectorAll('.dcard .gtw').forEach(w => w.classList.toggle('dscroll', w.scrollWidth > w.clientWidth + 2));
  window.addEventListener('resize', markWide);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dsent],[data-dslv]');
    if (!b || !P) return;
    if (b.dataset.dsent) P.browseSent({ tag: b.dataset.dsent }); else P.browseSent({ lv: +b.dataset.dslv });
  });

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M6.5 6.5l3.3 3.3M17.5 6.5l-3.3 3.3M6.5 17.5l3.3-3.3M17.5 17.5l-3.3-3.3"/></svg>';
  // grammar units ask which diagrams mention them
  window.PZ_DIAG = { forUnit: id => DIAGS.filter(d => d.units.includes(id)).map(d => ({ id: d.id, t: d.t })) };

  (window.PZ_PLUGINS = window.PZ_PLUGINS || []).push({
    nav: [['diag', 'diag', ICON, '도표']],
    routes: { diag: renderList, dg: renderOne },
    init(core) { P = core; },
  });
})();
