import {copyMarkup} from './copy-layout.js?v=20261206-36';

// 固定された3場面に、それぞれ左・右の順で1枚ずつ用意する。
export function choiceImages({game, history}) {
  return [0, 1].map(i => '/assets/love/story-anime/' + game + '-' + (history.length * 2 + i) + '.webp');
}

export function choiceHint(s, option) {
  if (!option.bonus.length) return copyMarkup(option.hint);
  return option.bonus.map(([j, n]) => {
    const gain = Math.min(n, 100 - s.values[j]);
    return `<span data-stat="${j}">${s.config.stats[j]} <strong>${gain ? '+' + gain : '上限'}</strong></span>`;
  }).join('');
}

export function createStoryDialog(img, onPick, onNext) {
  const dialog = document.getElementById('eventDialog');
  const choices = dialog.querySelector('#eventChoices');
  const result = dialog.querySelector('#eventResult');
  const next = dialog.querySelector('#eventNext');
  choices.addEventListener('click', e => {
    const button = e.target.closest('button[data-option]');
    if (dialog.open && button && !button.disabled) onPick(Number(button.dataset.option));
  });
  next.addEventListener('click', () => {
    if (!dialog.open || next.disabled) return;
    next.disabled = true;
    dialog.close();
    onNext();
  });

  return {
    open(s, text, total) {
      const event = s.pending;
      const area = s.game === 'first' ? (s.region === 'city' ? '　都会' : '　田舎') : '';
      dialog.querySelector('#eventAge').textContent = s.age + '歳' + area;
      dialog.querySelector('#eventProgress').textContent = '最重要選択 ' + (s.history.length + 1) + ' / ' + total;
      dialog.querySelector('#eventTitle').innerHTML = copyMarkup(event.title);
      // 短い文の途中で改行しない。長い名前を含む場合は枠の中で折り返す。
      const sentences = text.match(/[^。！？]*[。！？][」』]?|[^。！？]+$/gu) || [text];
      dialog.querySelector('#eventText').replaceChildren(...sentences.map(sentence => {
        const span = document.createElement('span');
        span.className = 'copy-unit';
        span.textContent = sentence;
        return span;
      }));
      result.hidden = next.hidden = next.disabled = true;
      result.textContent = '';
      const pictures = choiceImages(s);
      choices.replaceChildren(...event.options.map((option, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'choice';
        button.dataset.option = i;
        button.innerHTML = `<span class="choice-body"><b>${copyMarkup(option.label)}</b>
          <small>${choiceHint(s, option)}</small></span><span class="choice-action">選ぶ</span>`;
        const illustration = new Image();
        illustration.alt = '';
        illustration.onerror = () => illustration.remove();
        illustration.src = img(pictures[i]);
        button.prepend(illustration);
        return button;
      }));
      dialog.showModal();
      dialog.scrollTop = 0;
    },
    answer(i, text, label) {
      for (const button of choices.children) {
        button.disabled = true;
        const selected = Number(button.dataset.option) === i;
        button.classList.toggle('selected', selected);
        if (selected) button.querySelector('.choice-action').textContent = '✓ 選択しました';
      }
      result.hidden = false;
      result.textContent = text;
      next.textContent = label;
      next.hidden = next.disabled = false;
      next.focus({preventScroll: true});
      if (next.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom) {
        dialog.scrollTop = dialog.scrollHeight;
      }
    }
  };
}
