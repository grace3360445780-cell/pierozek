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
    { id: 'cases', th: 'mind', mm: 1, t: '7격 마인드맵', d: '격마다 질문어 · 쓰임 · 대표 전치사', lv: 'A1–A2', units: ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07'],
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
    { id: 'prep', th: 'mind', mm: 1, t: '전치사 × 격 지도', d: '어떤 전치사가 어떤 격을 부르나', lv: 'A1–B1', units: ['g12', 'g13', 'g14'],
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
    { id: 'meaning', th: 'mind', sec: 'first', t: '격을 뜻으로 이해하기', d: '격 = 한국어 조사. 해석해 보면 격이 보여요', lv: 'A1–B2', units: ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07', 'g40'],
      blocks: [
        { type: 'lead', t: '폴란드 사람은 표를 외워서 격을 고르지 않아요', p: ['명사가 문장에서 **무슨 역할**을 하는지 느끼고, 그 역할에 맞는 끝을 붙여요. 한국어에서 “버스**로** 가요”, “엄마**에게** 줘요”라고 조사를 고르는 것과 똑같아요.', '그래서 폴란드어 문장을 **한국어로 자연스럽게 해석해 보고, 어떤 조사가 붙는지** 보면 격이 거의 보여요. 격의 끝(-em, -owi, -u…)이 곧 조사예요.'] },
        { type: 'table', stack: 1, compact: 1, cap: '① 한국어 조사 ↔ 격', head: ['한국어로는', '격', '예'], rows: [
          ['은/는 · 이/가', '주격', 'Anna pracuje.'],
          ['을/를', '목적격', 'Mam kaw|ę.'],
          ['~의 · ~에서(떠나옴) · ~까지 · ~가 없다', '소유격', 'dom brat|a · z Polsk|i · do dom|u · nie mam czas|u'],
          ['~에게 · ~한테', '여격', 'Daję mam|ie kwiaty.'],
          ['~(으)로(수단) · ~와 함께 · ~로서', '기구격', 'jadę autobus|em · z brat|em · jestem lekarz|em'],
          ['~에(머무는 곳) · ~에 대해', '장소격', 'w szkol|e · o prac|y'],
          ['~아/야 (부를 때)', '호격', 'Mam|o! Kasi|u!'],
        ] },
        { type: 'mind', cap: '② 격마다 하나의 그림', m: { root: '격의 그림', sub: '이 그림으로 동사 · 전치사도 설명돼요', kids: [
          { t: '목적격', s: '직접 닿는 대상 · 향해 가는 곳', go: 'gunit/g02', items: ['동작이 곧바로 닿아요: mam, widzę, kupuję + 목적격', '움직여서 **도착할 곳**: idę na poczt**ę**, jadę w gór**y**', '기다림·부탁이 **향하는 곳**: czekam na autobus, proszę o pomoc', '**맞바꾸는 것**: dziękuję za pomoc (도움에 대한 대가로 감사)'] },
          { t: '소유격', s: '손에 닿지 않은 것 · 떨어진 것 · 일부', go: 'gunit/g03', items: ['**없어요**: nie mam czas**u**, bez cukr**u**', '**아직 손에 없어요**: szukam prac**y**, potrzebuję pomoc**y**', '**멀리하고 싶어요**: boję się ps**ów**, unikam cukr**u**', '**떨어져 나와요** z · od, **경계까지** do: z dom**u**, do dom**u**', '**일부·양**: trochę wod**y**, dużo ludz**i**, pięć lat'] },
          { t: '여격', s: '받는 사람 · 느끼는 사람', go: 'gunit/g06', items: ['무엇이 **그 사람에게 가요**: daję mam**ie**, pomagam brat**u** (그에게 도움을 줘요)', '**그 사람이 느껴요**: podoba mi się (나에게 좋게 보여요), smakuje mi', '기분·상태의 주인: zimno mi (나한테 추워요)'] },
          { t: '기구격', s: '도구 · 함께 · ~로서', go: 'gunit/g05', items: ['**무엇으로**: jadę autobus**em**, piszę długopis**em**', '**누구와 함께** z: z brat**em**', '**무엇으로서** 있다·되다: jestem nauczyciel**em**, został lekarz**em**', '**손에 쥐고 움직이듯**: kieruję zespoł**em**, zajmuję się marketing**iem**', '곁에 **멈춰 있는 위치**: pod stoł**em**, przed dom**em**'] },
          { t: '장소격', s: '머무는 곳 · 머무는 생각', go: 'gunit/g04', items: ['**머무는 곳**: w szkol**e**, na poczc**ie**, przy oknie', '**생각이 머무는 주제** o: myślę o prac**y**, mówię o tob**ie**', '**악기 위에서** 연주: gram na gitarz**e**', '전치사 없이는 절대 안 써요'] },
          { t: '주격 · 호격', s: '주인공 · 부르기', go: 'gunit/g07', items: ['**누가** 하나요: **Ania** pracuje.', '**부를 때**: Mamo! Panie profesorze!'] },
        ] } },
        { type: 'table', stack: 1, cap: '③ 같은 전치사, 머무르면 ↔ 움직이면', head: ['', '머무름 (어디에?)', '움직임 (어디로?)'], rows: [
          ['na', 'Jestem na poczc|ie. (장소격)', 'Idę na poczt|ę. (목적격)'],
          ['w', 'Jestem w gór|ach. (장소격)', 'Jadę w gór|y. (목적격)'],
          ['pod', 'Kot leży pod stoł|em. (기구격)', 'Kot wchodzi pod stół. (목적격)'],
          ['przed', 'Czekam przed dom|em. (기구격)', 'Wyjdź przed dom. (목적격)'],
        ] },
        { type: 'table', stack: 1, cap: '④ 한국어로는 ‘을/를’인데 다른 격? → 다시 해석해 보기', head: ['폴란드어', '그냥 해석', '그림대로 다시 해석'], rows: [
          ['pomagać + 여격', '형을 도와요', '형**에게** 도움을 줘요 → 받는 사람'],
          ['dziękować + 여격', '선생님을 고마워해요', '선생님**께** 감사를 전해요 → 받는 사람'],
          ['szukać + 소유격', '일을 찾아요', '아직 없는 일을 찾아 헤매요 → 손에 없음'],
          ['bać się + 소유격', '개를 무서워해요', '개**로부터** 멀어지고 싶어요 → 떨어짐'],
          ['interesować się + 기구격', '스포츠에 관심 있어요', '스포츠**로** 나를 채워요 → 도구'],
          ['kierować + 기구격', '팀을 이끌어요', '팀을 핸들처럼 쥐고 움직여요 → 도구'],
          ['grać w / na', '축구를 해요 / 기타를 쳐요', 'w piłk|ę 놀이 속으로 · na gitarz|e 악기 위에서'],
        ] },
        { type: 'note', items: ['**순서**: ① 한국어로 해석해 조사를 본다 → ② 그 조사의 그림에 맞는 격을 고른다 → ③ 느낌과 다르면 동사 × 격 지도에서 확인한다.', '모든 동사가 그림대로 설명되지는 않아요. słuchać muzyki(소유격)처럼 **습관으로 굳은 것**도 있어요. 그런 건 동사 × 격 지도에서 따로 외우면 돼요.', '폴란드 사람도 이 “느낌”은 어릴 때부터 많이 듣고 생긴 거예요. 문장을 소리 내어 많이 읽을수록 빨라져요.'] },
      ] },
    { id: 'choose', th: 'flow', sec: 'first', t: '격 고르기 흐름도', d: '전치사 → 동사 → 숫자 → 부정 순서로 확인', lv: 'A2–B1', units: ['g03', 'g02', 'g05', 'g12', 'g14', 'g15', 'g40'],
      blocks: [
        { type: 'flow', steps: [
          { q: '명사 앞에 전치사가 있나요?', yes: { t: '전치사가 격을 정해요', c: 'sec', ex: 'do dom**u** · w dom**u** · z brat**em**', n: '전치사 × 격 지도를 보세요. w · na · pod 등은 머무름/움직임에 따라 달라요.' } },
          { q: '동사가 정해 둔 격이 있나요? (pomagać, szukać, interesować się…)', yes: { t: '동사가 정한 격', c: 'sec', ex: 'Pomagam mam**ie**. Szukam prac**y**.', n: '동사 × 격 지도를 보세요.' } },
          { q: '숫자 5 이상이나 dużo · mało · ile 뒤인가요?', yes: { t: '복수 소유격', c: 'pri', ex: 'pięć lat · dużo ludz**i** · ile osób?', n: '2 · 3 · 4는 복수 주격: dwa lata.' } },
          { q: '부정문의 목적어인가요?', yes: { t: '소유격', c: 'pri', ex: 'Nie mam czas**u**. Nie lubię kaw**y**.', n: '목적격 자리만 바뀌어요. 다른 격은 그대로예요.' } },
          { q: '동사가 직접 닿는 대상(을/를)인가요?', yes: { t: '목적격', c: 'sec', ex: 'Mam czas. Lubię kaw**ę**.', n: '' } },
          { q: 'być · zostać 뒤의 명사(직업·신분)인가요?', yes: { t: '기구격', c: 'sec', ex: 'Jestem nauczyciel**em**. Została lekark**ą**.', n: '형용사만 오면 주격: Jestem zmęczony.' } },
        ], end: { t: '주격 (부를 때는 호격)', c: 'sec', ex: '**Anna** pracuje. · Mam**o**!', n: '문장의 주인공이에요.' } },
      ] },
    { id: 'alt', th: 'table', t: '자음 교체', d: 'w Krakowie, o Polsce, studenci… 끝이 바뀌는 규칙', lv: 'A2–B1', units: ['g04', 'g06', 'g10', 'g09'],
      blocks: [
        { type: 'table', cap: '장소격 · 여격의 -e 앞에서', head: ['끝', '바뀌면', '예'], rows: [
          ['-t', '-cie', 'student → o studen|cie'],
          ['-d', '-dzie', 'woda → w wo|dzie'],
          ['-r', '-rze', 'teatr → w teat|rze, siostra → sios|trze'],
          ['-ł', '-le', 'szkoła → w szko|le, stół → na sto|le'],
          ['-n · -m · -p · -b · -w', '+ie', 'telefon → o telefon|ie, sklep → w sklep|ie, Kraków → w Krakow|ie'],
          ['-s · -z', '+ie', 'nos → w nos|ie, baza → w baz|ie'],
          ['-st', '-ście', 'miasto → w mie|ście'],
          ['-k (여성)', '-ce', 'Polska → w Pol|sce, matka → mat|ce'],
          ['-g (여성)', '-dze', 'Praga → w Pra|dze, noga → no|dze'],
          ['-ch (여성)', '-sze', 'mucha → mu|sze'],
        ] },
        { type: 'note', items: ['남성·중성 -k · -g · -ch는 바뀌지 않고 **-u**: w parku, na dachu.', '바뀌면서 모음도 변하기도 해요: miasto → w mieście, las → w lesie, sąsiad → o sąsiedzie (a → e).'] },
        { type: 'table', cap: '남성 사람 복수 (명사 · 형용사)', head: ['끝', '바뀌면', '예'], rows: [
          ['-t', '-ci', 'student → studen|ci'],
          ['-d', '-dzi', 'sąsiad → sąsie|dzi'],
          ['-r', '-rzy', 'aktor → akto|rzy, dobry → dob|rzy'],
          ['-k', '-cy', 'Polak → Pola|cy, polski → pols|cy'],
          ['-g', '-dzy', 'kolega → kole|dzy, drogi → dro|dzy'],
          ['-ch', '-si', 'Czech → Cze|si, cichy → ci|si'],
          ['-ł', '-li', 'miły → mi|li'],
          ['-ż', '-zi', 'duży → du|zi'],
          ['그 밖', '-i', 'nowy → now|i, ładny → ładn|i'],
        ] },
        { type: 'note', items: ['이 변화는 **남성 사람**일 때만: studenci ↔ koty, domy (사람이 아니면 그대로 -y).', '소리로 익히면 쉬워요: t → ć, d → dź, r → rz처럼 혀가 앞으로 “부드러워지는” 소리예요.'] },
      ] },
    { id: 'conn', th: 'mind', mm: 1, t: '연결어 지도', d: '이유 · 결과 · 조건 · 양보… 문장을 길게 잇기', lv: 'A2–B2', units: ['g17', 'g30', 'g31', 'g38', 'g39'],
      blocks: [
        { type: 'mind', m: { root: '연결어', sub: '앞에 거의 항상 쉼표', kids: [
          { t: '이유', s: '왜냐하면', go: 'gunit/g17', items: ['bo (말할 때) · ponieważ (격식) · dlatego że', 'Nie przyszedłem, **bo** byłem chory.'] },
          { t: '결과', s: '그래서', go: 'gunit/g17', items: ['więc · dlatego · zatem (격식)', 'Byłem chory, **więc** nie przyszedłem.'] },
          { t: '대조 · 양보', s: '하지만 · ~인데도', go: 'gunit/g17', items: ['ale · jednak · lecz (격식)', 'chociaż / choć · mimo że', '**Chociaż** padało, poszliśmy na spacer.'] },
          { t: '조건', s: '만약', go: 'gunit/g30', items: ['jeśli / jeżeli: 실제로 그럴 수 있을 때', '**Jeśli** będzie ładnie, pojedziemy nad morze.', 'gdyby: 사실과 다른 가정 → 조건법', '**Gdybym** miał czas, pojechałbym.'] },
          { t: '목적', s: '~하려고 · ~하기를', go: 'gunit/g31', items: ['żeby / aby + 부정사: Uczę się, **żeby** pracować w Polsce.', '주어가 다르면 + 과거형: Chcę, **żebyś** przyszedł.'] },
          { t: '시간', s: '~할 때 · ~하기 전에', go: 'gunit/g17', items: ['kiedy / gdy · zanim · odkąd · dopóki', '**Zanim** wyjdziesz, zadzwoń do mnie.'] },
          { t: '내용 · 질문 · 설명', s: '~라고 · ~인지 · ~하는', go: 'gunit/g38', items: ['że: Myślę, **że** to dobry pomysł.', 'czy: Nie wiem, **czy** przyjdzie.', 'który: Firma, **w której** pracuję…'] },
          { t: '말하기 · 쓰기 순서', s: 'B2 말하기 · 이메일', go: 'gunit/g17', items: ['najpierw → potem → następnie → na koniec', 'po pierwsze, po drugie…', 'moim zdaniem · z jednej strony… z drugiej strony… · podsumowując'] },
        ] } },
      ] },
    { id: 'time', th: 'table', t: '시간 표현 지도', d: 'w poniedziałek, w maju, o piątej, za tydzień…', lv: 'A1–A2', units: ['g1t'],
      blocks: [
        { type: 'table', cap: '언제? Kiedy?', head: ['', '모양', '예'], rows: [
          ['요일', 'w + 목적격', 'w poniedziałek, we wtorek, w środ|ę'],
          ['달 · 해', 'w + 장소격', 'w styczni|u, w maj|u, w 2026 rok|u'],
          ['계절', '기구격', 'wiosn|ą, lat|em, jesieni|ą, zim|ą'],
          ['하루 중', '부사', 'rano, po południu, wieczorem, w nocy'],
          ['날짜', '서수 소유격', 'piąt|ego maja, pierwsz|ego stycznia'],
          ['시각', 'o + 서수 장소격', 'o piąt|ej, o wpół do szóstej (5:30)'],
        ] },
        { type: 'table', stack: 1, cap: '얼마 뒤 · 얼마 전 · 얼마 동안', head: ['', '모양', '예'], rows: [
          ['지금부터 ~ 뒤에', 'za + 목적격', 'za tydzień, za dwa dni'],
          ['~ 전에 (과거)', '… temu', 'tydzień temu, dwa lata temu'],
          ['~ 동안', 'przez + 목적격', 'przez godzin|ę, przez cały dzień'],
          ['~부터 ~까지', 'od … do + 소유격', 'od poniedziałk|u do piątk|u'],
          ['~ 후에', 'po + 장소격', 'po prac|y, po obiedzi|e'],
          ['~ 전에', 'przed + 기구격', 'przed prac|ą, przed obiad|em'],
          ['~ 안에', 'w ciągu + 소유격', 'w ciągu tygodni|a'],
          ['(예정) ~ 동안 · ~까지', 'na + 목적격', 'na tydzień, na jutro'],
          ['매 ~', 'co', 'co tydzień, co miesiąc, co roku'],
        ] },
        { type: 'note', items: ['묻는 말: **Kiedy?** 언제 · **O której?** 몇 시에 · **Jak długo?** 얼마나 오래 · **Od kiedy?** 언제부터', '**temu**는 명사 뒤에 와요: tydzień temu (O), temu tydzień (X).'] },
      ] },
    { id: 'comp', th: 'table', t: '비교급 · 최상급', d: '-szy, -ejszy, lepszy / najlepszy', lv: 'A2', units: ['g37'],
      blocks: [
        { type: 'table', cap: '형용사', head: ['만드는 법', '원급', '비교급', '최상급'], rows: [
          ['+ szy', 'nowy', 'now|szy', '**naj**nowszy'],
          ['+ szy', 'stary', 'star|szy', '**naj**starszy'],
          ['자음 둘 → + iejszy', 'trudny', 'trudn|iejszy', '**naj**trudniejszy'],
          ['자음 둘 → + iejszy', 'ładny', 'ładn|iejszy', '**naj**ładniejszy'],
          ['끝이 바뀜', 'drogi', 'droż|szy', '**naj**droższy'],
          ['-ok- 빠짐', 'wysoki', 'wyż|szy', '**naj**wyższy'],
          ['불규칙', 'dobry', 'lepszy', 'najlepszy'],
          ['불규칙', 'zły', 'gorszy', 'najgorszy'],
          ['불규칙', 'duży', 'większy', 'największy'],
          ['불규칙', 'mały', 'mniejszy', 'najmniejszy'],
          ['긴 단어', 'interesujący', 'bardziej ~', 'najbardziej ~'],
        ] },
        { type: 'table', cap: '부사', head: ['원급', '비교급', '최상급'], rows: [
          ['dobrze', 'lepiej', 'najlepiej'],
          ['źle', 'gorzej', 'najgorzej'],
          ['dużo', 'więcej', 'najwięcej'],
          ['mało', 'mniej', 'najmniej'],
          ['szybko', 'szybc|iej', '**naj**szybciej'],
          ['często', 'częśc|iej', '**naj**częściej'],
        ] },
        { type: 'note', items: ['~보다: **niż** + 주격 또는 **od** + 소유격: Jestem starszy **niż** brat / **od** brata.', '~ 중에서 가장: **z** + 소유격: najlepszy **z** nas.', '남성 사람 복수는 끝이 바뀌어요: lepsi, starsi, młodsi.', '덜 ~한: **mniej** ciekawy, **najmniej** ciekawy.'] },
      ] },
    { id: 'formal', th: 'table', t: '격식 표현 · 존댓말', d: 'Pan / Pani, 회사 이메일, 면접', lv: 'A2–B2', units: ['g07', 'g20'],
      blocks: [
        { type: 'table', cap: '반말 ↔ 존댓말', head: ['', '반말 (ty)', '존댓말 (Pan / Pani)'], rows: [
          ['만날 때', 'Cześć!', 'Dzień dobry!'],
          ['헤어질 때', 'Na razie! / Cześć!', 'Do widzenia!'],
          ['어디 살아요?', 'Gdzie mieszkasz?', 'Gdzie Pan / Pani mieszka?'],
          ['도와줄 수 있어요?', 'Możesz mi pomóc?', 'Czy może mi Pan / Pani pomóc?'],
          ['앉으세요', 'Usiądź.', 'Proszę usiąść.'],
          ['고마워요', 'Dzięki!', 'Dziękuję bardzo.'],
          ['여러 명에게', 'Macie pytania?', 'Czy Państwo mają pytania?'],
        ] },
        { type: 'note', items: ['**Pan / Pani**를 쓰면 동사는 **3인칭** (on / ona 꼴): Pan mieszka, Pani ma.', '부탁은 **Proszę + 부정사**: Proszę poczekać. Proszę podpisać tutaj.', '직함으로 부르기 (호격): **Panie** profesorze, **Pani** dyrektor.', '반말 제안은 보통 윗사람이나 나이 많은 쪽이 해요: **Mówmy sobie po imieniu.** / **Przejdźmy na ty.**'] },
        { type: 'table', stack: 1, cap: '회사 이메일', head: ['자리', '표현', '뜻'], rows: [
          ['첫 줄', 'Szanowna Pani / Szanowny Panie,', '(격식) ~님께'],
          ['첫 줄', 'Szanowni Państwo,', '(받는 사람을 모를 때)'],
          ['첫 줄', 'Dzień dobry,', '(덜 격식, 요즘 흔함)'],
          ['본문', 'W nawiązaniu do ogłoszenia…', '공고와 관련하여…'],
          ['본문', 'Zwracam się z prośbą o…', '~을 요청드립니다'],
          ['본문', 'W załączeniu przesyłam CV.', '이력서를 첨부합니다'],
          ['본문', 'Będę wdzięczna / wdzięczny za odpowiedź.', '답장 주시면 감사하겠습니다'],
          ['끝', 'Z poważaniem', '(격식) 드림'],
          ['끝', 'Pozdrawiam serdecznie', '(덜 격식) 인사드립니다'],
        ] },
      ] },
    { id: 'verbs', th: 'table', t: '동사 × 격 지도', d: '이 동사 뒤에는 어떤 격이 올까', lv: 'A2–B2', units: ['g40', 'g03', 'g06', 'g02', 'g05', 'g04'],
      blocks: [
        { type: 'tabs', tabs: [
          { t: '소유격', s: 'kogo? czego? · 손에 닿지 않은 것', go: 'gunit/g03', head: ['동사', '뜻', '예문'], rows: [
            ['szukać', '찾다', 'Szukam **pracy**.'], ['potrzebować', '필요하다', 'Potrzebuję **pomocy**.'], ['bać się', '무서워하다', 'Boję się **psów**.'],
            ['słuchać', '듣다', 'Słucham **muzyki**.'], ['uczyć się', '배우다', 'Uczę się **polskiego**.'], ['używać', '쓰다', 'Używam **komputera**.'],
            ['unikać', '피하다', 'Unikam **cukru**.'], ['wymagać', '필요로 하다', 'To wymaga **czasu**.'], ['dotyczyć', '~에 관한 것이다', 'To dotyczy **umowy**.']] },
          { t: '여격', s: 'komu? czemu? · 받는 사람 · 느끼는 사람', go: 'gunit/g06', head: ['동사', '뜻', '예문'], rows: [
            ['pomagać', '돕다', 'Pomagam **mamie**.'], ['dziękować', '감사하다', 'Dziękuję **panu**.'], ['ufać', '신뢰하다', 'Ufam **ci**.'],
            ['wierzyć', '믿다', 'Wierzę **mu**.'], ['przeszkadzać', '방해하다', 'Nie przeszkadzaj **mi**.'], ['podobać się', '마음에 들다', 'Podoba **mi** się.'],
            ['smakować', '맛있다', 'Smakuje **mi**.'], ['radzić', '조언하다', 'Radzę **ci** odpocząć.'], ['kibicować', '응원하다', 'Kibicuję **Polsce**.']] },
          { t: '목적격', s: 'kogo? co? · 직접 닿는 대상 · 향하는 곳', go: 'gunit/g02', head: ['동사', '뜻', '예문'], rows: [
            ['mieć · znać · lubić', '대부분의 타동사', 'Znam **Annę**.'], ['czekać na', '기다리다', 'Czekam na **autobus**.'], ['prosić o', '부탁하다', 'Proszę o **pomoc**.'],
            ['pytać o', '묻다', 'Pytam o **drogę**.'], ['dbać o', '챙기다', 'Dbam o **zdrowie**.'], ['przepraszać za', '사과하다', 'Przepraszam za **spóźnienie**.'],
            ['odpowiadać za', '책임지다', 'Odpowiadam za **sprzedaż**.'], ['ubiegać się o', '지원하다', 'Ubiegam się o **stanowisko**.'], ['liczyć na', '기대하다', 'Liczę na **ciebie**.']] },
          { t: '기구격', s: 'kim? czym? · 도구 · 함께 · ~로서', go: 'gunit/g05', head: ['동사', '뜻', '예문'], rows: [
            ['być · zostać', '~이다 · ~이 되다', 'Jestem **studentką**.'], ['interesować się', '관심 있다', 'Interesuję się **sportem**.'], ['zajmować się', '맡다 · 하다', 'Zajmuję się **marketingiem**.'],
            ['opiekować się', '돌보다', 'Opiekuję się **dzieckiem**.'], ['kierować', '이끌다', 'Kieruję **zespołem**.'], ['posługiwać się', '구사하다', 'Posługuję się **angielskim**.'],
            ['rozmawiać z', '이야기하다', 'Rozmawiam z **szefem**.'], ['zgadzać się z', '동의하다', 'Zgadzam się z **tobą**.'], ['spotykać się z', '만나다', 'Spotykam się z **klientem**.']] },
          { t: '장소격', s: 'o kim? o czym? · 늘 전치사와', go: 'gunit/g04', head: ['동사', '뜻', '예문'], rows: [
            ['myśleć o', '생각하다', 'Myślę o **pracy**.'], ['mówić o', '말하다', 'Mówię o **projekcie**.'], ['marzyć o', '꿈꾸다', 'Marzę o **podróży**.'],
            ['pamiętać o', '기억하다', 'Pamiętam o **spotkaniu**.'], ['zapomnieć o', '잊다', 'Zapomniałem o **terminie**.'], ['grać na', '연주하다', 'Gram na **gitarze**.'],
            ['znać się na', '잘 알다', 'Znam się na **finansach**.'], ['zależeć na', '(나에게) 중요하다', 'Zależy mi na **tej pracy**.'], ['uczestniczyć w', '참여하다', 'Uczestniczę w **szkoleniu**.']] },
        ] },
        { type: 'table', stack: 1, cap: '목적어가 둘인 동사', head: ['동사', '누구에게 / 누구를', '무엇을', '예'], rows: [
          ['dawać · mówić', '여격', '목적격', 'Daję mamie kwiaty.'],
          ['życzyć', '여격', '소유격', 'Życzę ci powodzenia.'],
          ['uczyć', '목적격', '소유격', 'Uczę dzieci polskiego.'],
          ['pytać', '목적격', 'o + 목적격', 'Zapytam szefa o urlop.'],
        ] },
        { type: 'note', items: ['**부정문이면 목적격 → 소유격**: Mam czas. → Nie mam czasu.', '다른 격 동사는 부정해도 그대로: Nie interesuję się sportem.', '이력서에 자주 나와요: posługiwać się językiem, zajmować się czymś, odpowiadać za coś, kierować zespołem.', '왜 이 격인지 궁금하면 **격을 뜻으로 이해하기**를 보세요.'] },
      ] },
    { id: 'family', th: 'mind', mm: 1, t: '단어 가족 · 접두사의 그림', d: '뿌리 하나 + 접두사 = 새 단어', lv: 'A2–B2', units: ['g27', 'g23'],
      blocks: [
        { type: 'lead', t: '뿌리 + 접두사의 그림 = 새 단어', p: ['폴란드어 단어는 **뿌리**(mów- 말하다, pis- 쓰다…)에 **접두사**를 붙여 만든 게 많아요. 접두사마다 공간의 그림이 하나씩 있어요.', '예를 들어 u-mowa는 “말로 정해 둔 것” → **계약**, wy-mowa는 “밖으로 내는 말” → **발음**이에요. 뿌리와 접두사를 알면 처음 보는 단어도 뜻을 짐작할 수 있어요.'] },
        { type: 'table', stack: 1, compact: 1, cap: '① 접두사의 그림', head: ['접두사', '그림', '예'], rows: [
          ['do-', '~까지 닿기 · 더하기', 'dojść 도착하다 · dopisać 덧붙여 쓰다 · dopłata 추가 요금'],
          ['od-', '떨어져 나가기 · 되돌리기', 'odejść 떠나다 · oddać 돌려주다 · odpowiedź 대답'],
          ['pod-', '아래에서 · 가까이 다가가기', 'podejść 다가가다 · podpis 서명 · podanie 지원서'],
          ['prze-', '가로질러 넘어가기', 'przejść 건너다 · przetłumaczyć 번역하다 · przerwa 쉬는 시간'],
          ['przy-', '다가와 붙기', 'przyjść 오다 · przypomnieć 떠올리게 하다 · przykleić 붙이다'],
          ['roz-', '사방으로 퍼지기 · 풀기', 'rozdać 나눠 주다 · rozpakować 짐을 풀다 · rozwiązanie 해결'],
          ['u-', '떨어져 나가기 · 마무리', 'uciec 도망가다 · umowa 계약'],
          ['w(e)-', '안으로', 'wejść 들어가다 · wpisać 써넣다 · wpływ 영향'],
          ['wy-', '밖으로 · 끝까지', 'wyjść 나가다 · wymowa 발음 · wydać 쓰다, 출판하다 · wypić 다 마시다'],
          ['z(e)-', '아래로 · 한데 모으기', 'zejść 내려가다 · zebranie 회의 · zjeść 다 먹다'],
          ['za-', '미리 · 시작 · 뒤로 넘어가기', 'zamówić 주문하다 · zacząć 시작하다 · zapisać się 등록하다'],
          ['na-', '위에 · 가득 채우기', 'nalać 따르다 · najeść się 배불리 먹다 · napisać 다 쓰다'],
          ['po-', '잠깐 · 출발', 'poczekać 잠깐 기다리다 · popracować 한동안 일하다 · pójść 가다'],
          ['współ-', '함께', 'współpraca 협력 · współpracownik 동료'],
        ] },
        { type: 'mind', cap: '② 단어 가족', m: { root: '뿌리', sub: '한 뿌리에서 갈라진 단어들', kids: [
          { t: 'mów-', s: '말하다', items: ['mówić 말하다 · **roz**mowa 대화 · **roz**mawiać 대화하다', '**u**mowa 계약 · **wy**mowa 발음', '**za**mówić 주문하다 · **za**mówienie 주문', '**od**mówić 거절하다 · **na**mówić 설득하다'] },
          { t: 'pis-', s: '쓰다', items: ['pisać 쓰다 · **na**pisać 다 쓰다 · pismo 문서, 글씨', '**pod**pis 서명 · **o**pis 설명 · **prze**pis 레시피, 규정', '**za**pisać się 등록하다 · **wy**pisać receptę 처방전을 써 주다'] },
          { t: 'prac-', s: '일', items: ['praca 일 · pracować 일하다 · pracownik 직원', 'pracodawca 고용주 · **współ**praca 협력', '**o**pracować (계획·문서를) 만들다'] },
          { t: 'da-', s: '주다', items: ['dać 주다 · **od**dać 돌려주다 · **do**dać 더하다', '**s**przedać 팔다 · **wy**dać 쓰다, 출판하다', '**po**dać 건네다 · **po**danie 지원서 · **za**danie 과제'] },
          { t: 'chodz- · jść', s: '가다', items: ['**w**ejście 입구 · **wy**jście 출구 · **prze**jście 건널목', '**przy**chodnia 동네 병원 · **do**chód 소득', '**wy**chodzić 나가다 · **przy**chodzić 오다'] },
          { t: 'ucz- · uk-', s: '배우다', items: ['uczyć 가르치다 · uczyć się 배우다 · **na**uczyć się 다 익히다', 'uczeń 학생 · **na**uczyciel 선생님', '**na**uka 배움, 학문 · uczelnia 대학'] },
          { t: 'sta-', s: '서다 · 놓다', items: ['stanowisko 직위 · **wy**stawa 전시회 · **u**stawa 법률', '**do**stać 받다 · **w**stać 일어나다 · **prze**stać 그만두다'] },
        ] } },
        { type: 'note', items: ['접두사가 붙은 동사는 대부분 **완료상**이에요: pisać → napisać, czytać → przeczytać.', '그림이 모든 단어에 딱 맞지는 않아요. 뜻을 **짐작하는 도구**로 쓰고, 정확한 뜻은 단어장에서 확인하세요.', '새 단어를 볼 때 “뿌리가 뭘까? 접두사 그림은?” 하고 나눠 보면 훨씬 오래 기억돼요.'] },
      ] },
    { id: 'aspect2', th: 'table', t: '상은 영상과 사진', d: '불완료상 = 과정을 찍은 영상, 완료상 = 결과 사진', lv: 'A2–B1', units: ['g23', 'g24', 'g22'],
      blocks: [
        { type: 'lead', t: '불완료상은 영상, 완료상은 사진', p: ['**불완료상**은 동작이 흘러가는 모습을 찍은 **영상**이에요. 하고 있는 중, 여러 번, 얼마나 오래 했는지를 보여줘요.', '**완료상**은 일이 끝난 순간을 찍은 **사진 한 장**이에요. 다 했다, 해낼 것이다, 그 결과를 보여줘요.'] },
        { type: 'table', stack: 1, cap: '같은 장면, 영상 ↔ 사진', head: ['장면', '영상 (불완료상)', '사진 (완료상)'], rows: [
          ['편지', 'Pisałam list. 편지를 쓰고 있었어요', 'Napisałam list. 편지를 다 썼어요'],
          ['책', 'Czytałem książkę. 책을 읽었어요 (읽는 모습)', 'Przeczytałem książkę. 책을 끝까지 읽었어요'],
          ['반복 ↔ 한 번', 'Codziennie robię zakupy. 매일 장을 봐요', 'Jutro zrobię zakupy. 내일 장을 볼게요'],
          ['배경 + 사건', 'Kiedy jadłam obiad, … 점심을 먹고 있을 때 (배경 영상)', '… zadzwonił telefon. 전화가 울렸어요 (한 장면)'],
          ['미래', 'Będę się uczyć cały dzień. 하루 종일 공부할 거예요', 'Nauczę się tego. 이걸 꼭 익힐 거예요'],
          ['질문', 'Czytałeś tę książkę? 그 책 읽어 본 적 있어?', 'Przeczytałeś już? 다 읽었어?'],
        ] },
        { type: 'note', items: ['**지금**은 찍고 있는 영상이라 불완료상만 돼요. 완료상의 현재형은 미래 뜻: napiszę = 쓸게요.', '짝 만드는 법 세 가지: **접두사** pisać → napisać, robić → zrobić · **모양 바꾸기** kupować → kupić, dawać → dać · **다른 단어** brać → wziąć, mówić → powiedzieć', '“얼마나 오래(przez godzinę, cały dzień)”가 붙으면 영상(불완료상), “다 · 벌써(już)”가 어울리면 사진(완료상)이에요.', '규칙으로 확인하고 싶으면 **상(相) 고르기** 흐름도를 보세요.'] },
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
  // stacked rows: for tables with sentences, each row becomes a small card (reads well on a phone)
  const stackH = b => b.compact ? `${b.cap ? `<div class="dcap">${esc(b.cap)}</div>` : ''}<div class="dstack">${b.rows.map(r => `<div class="drow"><div class="drt">${fm(r[0])} <span class="dto">→ ${esc(r[1])}</span></div><div>${fm(r[2])}</div></div>`).join('')}</div>`
    : `${b.cap ? `<div class="dcap">${esc(b.cap)}</div>` : ''}<div class="dstack">${b.rows.map(r => `<div class="drow"><div class="drt">${fm(r[0])}</div>${r.slice(1).map((x, i) => `<div class="drc"><span>${esc(b.head[i + 1])}</span><div>${fm(x)}</div></div>`).join('')}</div>`).join('')}</div>`;
  const tableH = b => b.stack ? stackH(b) : `${b.cap ? `<div class="dcap">${esc(b.cap)}</div>` : ''}<div class="gtw"><table class="gtab dtab ${b.head.length >= 5 ? 'wide' : ''}">
      <tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>
      ${b.rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${cell(x)}</td>` : `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div><div class="dswipe">옆으로 밀어서 더 보기 →</div>`;
  // keep each form on one line; break only between forms (" / ", ", ")
  const cell = x => /[.!?]$/.test(x) ? fm(x) : x.split(/(\s*[\/,·]\s*)/).map((p, i) => i % 2 ? esc(p) : `<span class="nw">${fm(p)}</span>`).join('');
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
  const mindH = b => `${b.cap ? `<div class="dcap">${esc(b.cap)}</div>` : ''}<div class="mind"><div class="mroot"><b>${esc(b.m.root)}</b>${b.m.sub ? `<span>${esc(b.m.sub)}</span>` : ''}</div>
      <div class="mlist top">${b.m.kids.map(k => nodeH(k, 1)).join('')}</div></div>`;
  const leadH = b => `<div class="dlead"><b>${esc(b.t)}</b>${b.p.map(x => `<p>${fm(x)}</p>`).join('')}</div>`;
  // one table per tab (used for 동사 × 격): only one case visible at a time
  const tabsH = b => `<div class="dtabs" role="tablist">${b.tabs.map((t, i) => `<button class="${i ? '' : 'on'}" data-dtab="${i}" role="tab">${esc(t.t)}</button>`).join('')}</div>
      ${b.tabs.map((t, i) => `<div class="dpane" data-dpane="${i}" ${i ? 'hidden' : ''}><div class="dpanehead"><span>${esc(t.s)}</span>${t.go ? `<button class="mgo" data-go="${t.go}">단원 ›</button>` : ''}</div>${tableH({ head: t.head, rows: t.rows })}</div>`).join('')}`;
  const blockH = b => ({ table: tableH, note: noteH, flow: flowH, mind: mindH, lead: leadH, tabs: tabsH }[b.type] || (() => ''))(b);

  const tileH = d => `<button class="card tile dtile" data-go="dg/${d.id}">${thumb(d.th)}
      <span class="tt"><b>${esc(d.t)}</b><span>${esc(d.d)}</span></span><span class="tag">${esc(d.lv)}</span></button>`;
  function renderList() {
    P.setNav('diag');
    const first = DIAGS.filter(d => d.sec === 'first'), mm = DIAGS.filter(d => d.mm && !d.sec);
    const ORDER = ['noun', 'adj', 'alt', 'pron', 'verbs', 'conj', 'past', 'aspect', 'aspect2', 'num', 'motion', 'comp', 'time', 'formal'];
    const rest = DIAGS.filter(d => !d.mm && !d.sec).sort((a, b) => (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99));
    P.app.innerHTML = `${P.head('도표', `도표 ${ALL.length}개 · 표 · 흐름도 · 마인드맵`)}
      <div class="shead">먼저 읽기</div>
      <div class="tiles">${first.map(tileH).join('')}</div>
      <div class="shead">마인드맵</div>
      <div class="tiles">${[...MAPS, ...mm].map(tileH).join('')}</div>
      <div class="shead">표와 흐름도</div>
      <div class="tiles">${rest.map(tileH).join('')}</div>`;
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
    const tb = e.target.closest('[data-dtab]');
    if (tb) {
      const box = tb.closest('.dcard'), i = tb.dataset.dtab;
      box.querySelectorAll('[data-dtab]').forEach(x => x.classList.toggle('on', x === tb));
      box.querySelectorAll('[data-dpane]').forEach(x => { x.hidden = x.dataset.dpane !== i; });
      return markWide();
    }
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
