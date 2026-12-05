/* A calm starting point: one goal, one pronunciation activity, and progress. */
(function (S) {
  'use strict';
  var core = S.core;
  var ui = S.ui;
  function render() {
    var session = core.currentSession();
    var pos = core.lastPosition();
    var word = (session.words || []).map(core.wordById).filter(Boolean)[0];
    var count = core.sessionDoneCount();
    var total = core.data.sessions.length;
    return '<div class="view-narrow learner-today"><p class="section-eyebrow">LEARN A LITTLE, USE IT TODAY</p>' +
      '<h1>Salama! Let’s speak Malagasy.</h1>' +
      '<section class="panel today-goal"><h2>Today’s goal</h2><p class="lead">' + ui.esc(session.focus) + '</p>' +
      '<p>Learn 3–5 useful phrases. Listen, repeat, then try a short conversation at your own pace.</p>' +
      '<div class="btn-row"><a class="btn btn-lg" href="' + (pos ? core.positionHash(pos) : '#/session/' + session.id + '/dialogue') + '">' +
      (pos ? 'Continue lesson' : 'Start lesson') + ' ' + ui.icon('arrow-right') + '</a></div></section>' +
      (word ? '<section class="panel today-sound"><p class="section-eyebrow">ONE PHRASE TO TRY</p><h2 lang="mg">' + ui.esc(word.mg) + '</h2>' +
        ui.pronunciation(word) + '<p class="lead">' + ui.esc(word.en) + '</p><div class="btn-row">' + ui.speakButtons(word.mg, {wordId:word.id}) +
        '</div><p class="meta">Your recordings play first. Tiana’s Malagasy review is still in progress.</p></section>' : '') +
      '<section class="panel"><h2>Your progress</h2><p>' + count + ' of ' + total + ' sessions complete</p>' +
      '<progress aria-label="Completed sessions" value="' + count + '" max="' + total + '">' + count + '/' + total + '</progress>' +
      '<div class="btn-row"><a class="btn btn-secondary" href="#/progress">View progress</a></div></section></div>';
  }
  function mount(root) {
    // The main element survives route changes: bind once, rather than accumulating handlers.
    if (root._todaySpeechBound) return;
    root._todaySpeechBound = true;
    root.addEventListener('click', function (event) {
      if (!location.hash || /^#\/?(today)?$/.test(location.hash)) ui.speakFrom(event);
    });
  }
  S.views = S.views || {};
  S.views.today = {render:render, mount:mount, nav:'today'};
})(window.Salama);
