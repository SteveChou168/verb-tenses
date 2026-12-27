// The grammar and the timelines, shared by the page builder and the page itself.
// Times: 0 past, 1 present, 2 future. States: 0 simple, 1 continuous, 2 perfect, 3 perfect continuous.
const TENSE = (() => {
  // Base, past, participle, -ing, object. Chinese: verb, phrase, with 了, finished.
  const verbs = [
    ['eat', 'ate', 'eaten', 'eating', 'lunch', '吃', '吃午餐', '吃了午餐', '吃完午餐'],
    ['write', 'wrote', 'written', 'writing', 'a letter', '寫', '寫信', '寫了一封信', '寫完一封信'],
    ['read', 'read', 'read', 'reading', 'a book', '讀', '讀書', '讀了一本書', '讀完一本書'],
    ['do', 'did', 'done', 'doing', 'my homework', '寫', '寫作業', '寫了作業', '寫完作業'],
    ['make', 'made', 'made', 'making', 'a cake', '做', '做蛋糕', '做了一個蛋糕', '做好一個蛋糕'],
    ['draw', 'drew', 'drawn', 'drawing', 'a picture', '畫', '畫圖', '畫了一張圖', '畫好一張圖'],
    ['sing', 'sang', 'sung', 'singing', 'a song', '唱', '唱歌', '唱了一首歌', '唱完一首歌'],
    ['play', 'played', 'played', 'playing', 'soccer', '踢', '踢足球', '踢了足球', '踢完足球'],
    ['clean', 'cleaned', 'cleaned', 'cleaning', 'my room', '打掃', '打掃房間', '打掃了房間', '打掃完房間'],
    ['cook', 'cooked', 'cooked', 'cooking', 'dinner', '煮', '煮晚餐', '煮了晚餐', '煮好晚餐'],
  ];
  const predicate = ([base, past, pp, ing], t, a) => [
    [past, 'was ' + ing, 'had ' + pp, 'had been ' + ing],
    [base, 'am ' + ing, 'have ' + pp, 'have been ' + ing],
    ['will ' + base, 'will be ' + ing, 'will have ' + pp, 'will have been ' + ing],
  ][t][a];
  const cue = [
    ['yesterday', 'when you called', 'before you called', 'for an hour before you called'],
    ['every day', 'right now', 'already', 'for an hour'],
    ['tomorrow', 'when you call tomorrow', 'before you call tomorrow', 'for an hour when you call tomorrow'],
  ];
  const mean = (template, v) => template.replaceAll('{v}', v[5]).replaceAll('{a}', v[6]).replaceAll('{b}', v[7]).replaceAll('{c}', v[8]);
  // A timeline 1000 wide. The bar runs from x0 to x1 (a dot when they meet), the flag stands at the moment
  // the sentence looks from, and dots show a habit.
  const at = [167, 500, 833];
  const shape = (t, a) => {
    const x = at[t];
    return {
      x0: x - [0, 78, 104, 136][a], x1: x + [0, 78, -104, 0][a],
      flag: a || t === 1 ? 1 : 0, at: x, link: a === 2 ? 1 : 0, habit: t === 1 && !a ? 1 : 0,
    };
  };
  const mark = (s) =>
    '<path class="tl-link" opacity="' + s.link + '" d="M' + s.x1 + ' 70H' + s.at + '"/>' +
    '<path class="tl-bar" opacity="' + (1 - s.habit) + '" d="M' + s.x0 + ' 70H' + (s.x1 + 0.01) + '"/>' +
    '<g class="tl-habit" opacity="' + s.habit + '">' + [-204, -136, -68, 0, 68, 136, 204].map((d) => '<circle cx="' + (s.at + d) + '" cy="70" r="12"/>').join('') + '</g>' +
    '<g class="tl-flag" opacity="' + s.flag + '" transform="translate(' + s.at + ')"><path d="M0 24V104"/><path class="tl-head" d="M-13 10h26L0 32z"/></g>';
  return { verbs, predicate, cue, mean, shape, mark, at };
})();
