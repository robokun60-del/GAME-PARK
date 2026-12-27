/* GAME PARK - サッカー観戦スタジアム (3Dサッカー)
 * 本体は games/soccer-stadium/index.html。ここでは iframe で読み込み、
 * 全画面・横向き固定と、プレイ回数・最多ゴールの記録を受け持ちます。 */
window.GP.registerGame('soccer-stadium', function (root, api) {
  'use strict';
  var GP = window.GP;
  var SRC = 'games/soccer-stadium/';
  var frame = null;
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function fmtBest(v) { return v === null ? 'まだなし' : v + 'ゴール'; }

  function poster() {
    root.innerHTML =
      '<div class="sd-poster">' +
        '<img src="assets/images/soccer-stadium.svg" alt="" width="640" height="400">' +
        '<div class="sd-poster-body">' +
          '<p class="sd-tag">3D サッカー観戦</p>' +
          '<button type="button" class="btn btn-primary btn-lg" data-sd="play">▶ 横画面でプレイ</button>' +
          '<p class="sd-note">' + (touch ? '📱 スマホは横向きがおすすめ' : '🖱️ マウスだけで遊べます') + '</p>' +
          '<p class="sd-best">1試合の最多ゴール <b>' + fmtBest(api.getBest()) + '</b></p>' +
        '</div>' +
      '</div>';
  }

  function play() {
    root.innerHTML = '<div class="sd-frame"><iframe src="' + SRC + '" title="サッカー観戦スタジアム" allow="fullscreen; autoplay; gamepad" allowfullscreen></iframe></div>';
    frame = root.querySelector('iframe');
    /* スマホ・タブレットは全画面 + 横向き固定。PCはページ内で遊び、全画面ボタンでも大きくできる */
    if (touch || window.innerWidth < 900) GP.fullscreen.enter({ landscape: true });
    frame.addEventListener('load', function () { try { frame.contentWindow.focus(); } catch (e) { /* noop */ } });
  }

  function onClick(e) { if (e.target.closest('[data-sd="play"]')) play(); }
  function onMessage(e) {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    var d = e.data || {};
    if (d.gp !== 'soccer-stadium') return;
    /* 準備ができたら、全画面の終了ボタンはゲーム内のものに切り替える (操作ボタンと重なるため) */
    if (d.type === 'ready') root.classList.add('has-own-fs');
    if (d.type === 'exitfs') GP.fullscreen.exit();
    if (d.type === 'start') api.recordPlay();
    if (d.type === 'end' && typeof d.goals === 'number' && d.goals >= 1) api.submitScore(Math.round(d.goals));
  }

  root.addEventListener('click', onClick);
  window.addEventListener('message', onMessage);
  poster();

  return function unmount() {
    window.removeEventListener('message', onMessage);
    if (frame) frame.src = 'about:blank';
  };
});
