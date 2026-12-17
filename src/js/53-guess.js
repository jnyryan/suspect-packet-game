/* ---------- a guess before a test. Nobody is told they are wrong: picked(i) gets the answer, and the test does the telling ---------- */
function guess(title, question, answers, picked) {
  sprung(); // a double tap on what led here is not an answer
  show(
    `<h2 style="padding-right:54px">${title}</h2><p class="big">${question}</p><div class="picks">${answers.map((a, i) => `<button data-pick="${i}">${a}</button>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
  );
  panel.querySelectorAll('[data-pick]').forEach((b) => {
    b.onclick = () => {
      sfx.key();
      picked(+b.dataset.pick);
    };
  });
  keysFor(); // not on an answer, or Enter would guess for somebody who has not read the question
  choices('[data-pick]');
}
