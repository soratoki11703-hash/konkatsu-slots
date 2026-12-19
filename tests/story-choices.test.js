import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Story } from '../public/js/love/story.js';
import { choiceImages, choiceHint } from '../public/js/love/story-choices.js';
import { copyMarkup } from '../public/js/love/copy-layout.js';

for (const game of ['wealth', 'first']) {
  test(game + ' offers two distinct, packaged anime illustrations per question in both settings', async () => {
    for (const setting of [{gender:'male', region:'country'}, {gender:'female', region:'city'}]) {
      const s = Story.create(game, setting, 46);
      const paths = new Set();
      while (!s.end) {
        Story.spin(s);
        if (!s.pending) continue;
        const images = choiceImages(s);
        assert.equal(images.length, 2);
        for (const [i, src] of images.entries()) {
          assert.ok(!paths.has(src), src);
          paths.add(src);
          assert.equal(src,'/assets/love/story-anime/'+game+'-'+(s.history.length*2+i)+'.webp');
          const bytes = await readFile(new URL('../public' + src, import.meta.url));
          assert.equal(bytes.toString('ascii',8,12),'WEBP');
          const option = s.pending.options[i];
          assert.equal(copyMarkup(option.label).replace(/<[^>]+>/g, ''), option.label);
          assert.ok(choiceHint(s, option).length > 0);
        }
        Story.choose(s, 0);
      }
      assert.equal(paths.size, 6);
    }
  });
}

test('Only the prompt changes when a relationship continues at 26', () => {
  function laterChoices(decision) {
    const s = Story.create('wealth', {}, 46);
    while (!s.end) {
      Story.spin(s);
      if (s.pending) Story.choose(s, s.age === 26 ? decision : 0);
    }
    return s.history.filter(h => h.age > 26);
  }
  const keep = laterChoices(0), leave = laterChoices(1);
  assert.deepEqual(keep.map(h => h.options), leave.map(h => h.options));
  assert.equal(keep.length, 1);
  assert.match(keep[0].text, /六年付き合ってきた恋人/);
  assert.match(leave[0].text, /二年前に出会った恋人/);
});

test('Bonus labels show the actual capped gain and no +0 at the limit', () => {
  const s = Story.create('wealth', {}, 46);
  while (!s.pending) Story.spin(s);
  const option = s.pending.options[0];
  s.values[1] = 98;
  s.values[2] = 100;
  const hint = choiceHint(s, option).replace(/<[^>]+>/g, '');
  assert.equal(hint, '教養 +2気品 上限');
  Story.choose(s, 0);
  assert.deepEqual(s.values.slice(1, 3), [100, 100]);
});

test('Both games use the anime cut-ins and show the consultation directly under the result', async () => {
  const source = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8');
  const edition = await source('js/love/story-edition.js');
  const cutin = await source('js/love/cutin.js');
  assert.doesNotMatch(edition + cutin, /real-cutin-|結果とご案内を見る/);
  for (const kind of ['gold','rainbow','freeze']) {
    assert.ok(cutin.includes('anime-cutin-' + kind));
    const bytes = await readFile(new URL('../public/assets/love/anime-cutin-' + kind + '.png',import.meta.url));
    assert.equal(bytes.toString('ascii',1,4),'PNG');
  }
  assert.match(await source('css/story.css'), /bridal-anime\.webp/);
  for (const slug of ['tamanokoshi','first-love']) {
    const html = await source(slug + '/index.html');
    assert.doesNotMatch(html, /id="finishButton"/);
    assert.match(html, /id="resultCard"[\s\S]+id="resultScene"[\s\S]+id="resultMetric"/);
  }
  assert.match(edition, /class="report-tools"[\s\S]+class="consult"[\s\S]+data-cv="official-line"/);
});
