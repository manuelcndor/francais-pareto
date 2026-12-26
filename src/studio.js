import { articulationCue, compareSpeech, listenOnce, recognitionMessage } from './pronunciation.js';
import { createTake, clipRhythm, TAKE_SECONDS } from './recording.js';
import { speakFrenchAsync, stopAllAudio } from './audio.js';

const microphone = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>`;

export function studioButton(text, esc, label = '') {
  return `<button type="button" class="studio-open ${label ? 'btn btn-secondary btn-sm' : 'icon-btn'}"
    data-studio="${esc(text)}" aria-haspopup="dialog" aria-label="Travailler la prononciation · ${esc(text)}" title="Travailler la prononciation">${microphone}${label}</button>`;
}

export function openStudio(trigger, rate) {
  const target = trigger.dataset.studio;
  const modal = document.createElement('dialog');
  modal.id = 'studio';
  modal.setAttribute('aria-labelledby', 'studio-title');
  modal.innerHTML = `<div class="stack-md">
    <div class="row-between">
      <h2 class="section-title" id="studio-title">Prononciation</h2>
      <button type="button" class="icon-btn" id="studio-close" aria-label="Fermer" autofocus>×</button>
    </div>
    <section class="studio-model stack-sm">
      <div class="eyebrow">Phrase à répéter</div>
      <p class="french-prose" id="studio-target"></p>
      <details class="text-sm"><summary>Conseil de prononciation</summary><p id="studio-cue"></p></details>
      <div class="row">
        <button type="button" class="btn btn-secondary btn-sm" id="studio-normal">Écouter le modèle</button>
        <button type="button" class="btn btn-secondary btn-sm" id="studio-slow">Au ralenti</button>
      </div>
    </section>
    <div class="row studio-modes" role="group" aria-label="Type de pratique">
      <button type="button" id="mode-local" aria-pressed="true">Ma voix</button>
      <button type="button" id="mode-check" aria-pressed="false">Mots reconnus</button>
    </div>
    <section class="stack-sm" id="studio-check" hidden>
      <p class="text-sm muted" id="check-notice">Pour cette nouvelle prise, ton navigateur peut envoyer ta voix à son service de reconnaissance. Parlez ne conserve ni l’audio ni le texte.</p>
      <div><button type="button" class="btn btn-ink" id="check-start" aria-describedby="check-notice">${microphone} Parler et vérifier</button></div>
      <p id="check-status" class="text-sm" role="status"></p>
      <div id="check-result" class="stack-sm" hidden>
        <div><span class="eyebrow">Le navigateur a compris</span><p id="check-heard" class="french-prose"></p></div>
        <ul id="check-changes" class="text-sm"></ul>
        <div><button type="button" class="btn btn-secondary" id="check-replay"></button></div>
        <p class="text-xs muted">Cette comparaison dépend de la transcription. Elle ne mesure ni l’accent ni chaque son.</p>
      </div>
    </section>
    <section class="stack-sm" id="studio-local">
      <p class="text-sm muted">Enregistre ta voix, puis compare les deux versions. Ta prise reste sur cet appareil et disparaît à la fermeture.</p>
      <div class="row">
        <button type="button" class="btn btn-ink" id="studio-record">${microphone} M’enregistrer</button>
        <span id="studio-time" class="mono text-xs">${TAKE_SECONDS} s max.</span>
      </div>
      <div class="text-sm" id="studio-status" role="status"></div>
      <div id="studio-clip" hidden>
        <div id="studio-wave" aria-hidden="true"></div>
        <audio controls preload="metadata" aria-label="Ma dernière prise"></audio>
        <button type="button" class="text-link muted" id="studio-delete">Effacer la prise</button>
      </div>
    </section>
  </div>`;
  const $ = selector => modal.querySelector(selector);
  const record = $('#studio-record');
  const status = $('#studio-status');
  const timer = $('#studio-time');
  const player = $('audio');
  const wave = $('#studio-wave');
  const clip = $('#studio-clip');
  const modes = [$('#mode-local'), $('#mode-check')];
  const models = [$('#studio-normal'), $('#studio-slow'), $('#check-replay')];
  const setBusy = busy => {
    for (const button of [...modes, ...models]) button.disabled = busy;
  };
  $('#studio-target').textContent = target;
  $('#studio-cue').textContent = articulationCue(target);

  let take, clock, url;
  function silence() {
    player.pause();
    stopAllAudio();
  }
  function clearClip() {
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (url) URL.revokeObjectURL(url);
    url = null;
    clip.hidden = true;
    wave.replaceChildren();
    status.textContent = '';
  }
  function idle() {
    clearInterval(clock);
    clock = null;
    take = null;
    timer.textContent = TAKE_SECONDS + ' s max.';
    record.textContent = url ? 'Nouvelle prise' : 'M’enregistrer';
    setBusy(false);
  }
  async function present(blob) {
    const current = url = URL.createObjectURL(blob);
    player.src = url;
    clip.hidden = false;
    idle();
    status.textContent = 'Réécoute ta voix, puis le modèle.';
    try {
      const rhythm = await clipRhythm(blob);
      if (url !== current) return;
      if (!rhythm) {
        status.textContent = 'Son trop faible ou trop bref. Rapproche-toi du micro et réessaie.';
        return;
      }
      const { seconds, pauses, bars } = rhythm;
      for (const height of bars) {
        const bar = document.createElement('i');
        bar.style.height = height + '%';
        wave.append(bar);
      }
      status.textContent = `${seconds.toLocaleString('fr-FR', {maximumFractionDigits: 1})} s du premier au dernier son · ${pauses} pause${pauses > 1 ? 's' : ''} de 0,6 s ou plus. ` +
        (pauses ? 'Vérifie que tes pauses suivent le sens de la phrase.' : 'Compare ton rythme à celui du modèle.');
    } catch {
      // Some browsers can play their recording format but cannot decode it for analysis.
    }
  }

  models.slice(0, 2).forEach((button, i) => {
    button.onclick = () => {
      player.pause();
      speakFrenchAsync(target, { rate: i ? 0.72 : rate });
    };
  });
  player.onplay = stopAllAudio;
  $('#studio-delete').onclick = () => {
    clearClip();
    idle();
    record.focus();
  };
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    record.disabled = true;
    status.textContent = 'Enregistrement indisponible ici. Écoute le modèle, puis répète la phrase à voix haute.';
  }
  record.onclick = () => {
    if (take) {
      if (clock) take.stop();
      else {
        take.cancel();
        idle();
        status.textContent = 'Demande annulée.';
      }
      return;
    }
    silence();
    clearClip();
    record.textContent = 'Annuler';
    status.textContent = 'Autorise le micro pour commencer.';
    setBusy(true);
    take = createTake({
      onStart() {
        status.textContent = 'Enregistrement en cours. À toi de parler !';
        record.textContent = 'Arrêter';
        const started = Date.now();
        timer.textContent = '0 / ' + TAKE_SECONDS + ' s';
        clock = setInterval(() => {
          timer.textContent = Math.floor((Date.now() - started) / 1000) + ' / ' + TAKE_SECONDS + ' s';
        }, 1000);
      },
      onClip: present,
      onError(message) { idle(); status.textContent = message; }
    });
    take.start();
  };

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const check = $('#check-start');
  const message = $('#check-status');
  const result = $('#check-result');
  let cancelRecognition, previousHits;
  modes.forEach((mode, i) => {
    mode.onclick = () => {
      silence();
      modes.forEach(button => button.setAttribute('aria-pressed', String(button === mode)));
      $('#studio-check').hidden = i === 0;
      $('#studio-local').hidden = i !== 0;
    };
  });
  if (!Recognition) {
    check.hidden = true;
    $('#check-notice').textContent = 'Ce navigateur ne propose pas de reconnaissance vocale. Dans « Ma voix », réécoute ta prise et compare-la au modèle.';
  }
  function showComparison(transcript, error) {
    cancelRecognition = null;
    setBusy(false);
    check.textContent = 'Réessayer';
    const comparison = compareSpeech(target, transcript);
    if (!comparison) {
      message.textContent = recognitionMessage(error || 'no-speech');
      return;
    }
    const { hits, total, changes, phrase } = comparison;
    const prior = previousHits == null ? '' : ` · Essai précédent ${previousHits}/${total}`;
    previousHits = hits;
    message.textContent = `Mots reconnus · ${hits}/${total}${prior}`;
    $('#check-heard').textContent = transcript;
    const list = $('#check-changes');
    list.replaceChildren();
    for (const change of changes) {
      const item = document.createElement('li');
      item.textContent = !change.target ? `En plus · « ${change.heard} »`
        : !change.heard ? `Non repéré · « ${change.target} »`
        : `À reprendre · « ${change.target} » entendu comme « ${change.heard} »`;
      list.appendChild(item);
    }
    if (!changes.length) {
      const item = document.createElement('li');
      item.textContent = 'Tous les mots ont été reconnus. Répète maintenant sans lire.';
      list.appendChild(item);
    }
    const replay = $('#check-replay');
    replay.hidden = !changes.length;
    replay.textContent = `Réécouter « ${phrase} »`;
    replay.onclick = () => speakFrenchAsync(phrase, { rate: 0.72 });
    result.hidden = false;
  }
  check.onclick = () => {
    if (cancelRecognition) {
      cancelRecognition();
      cancelRecognition = null;
      setBusy(false);
      message.textContent = 'Écoute annulée.';
      check.textContent = 'Réessayer';
      return;
    }
    if (!navigator.onLine) {
      message.textContent = 'Hors connexion, utilise « Ma voix » pour te réécouter.';
      return;
    }
    silence();
    setBusy(true);
    check.textContent = 'Annuler';
    result.hidden = true;
    message.textContent = 'Activation du micro…';
    const cancel = listenOnce(Recognition, {
      ready() { message.textContent = 'À toi ! Dis la phrase, puis marque une pause.'; },
      finish: showComparison
    });
    // A blocked API may fail synchronously in the constructor or start().
    if (modes[0].disabled) cancelRecognition = cancel;
  };

  function close() {
    cancelRecognition?.();
    take?.cancel();
    clearInterval(clock);
    clock = null;
    silence();
    clearClip();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', close);
    modal.close();
    modal.remove();
    trigger.focus({ preventScroll: true });
  }
  function onVisibility() {
    if (document.hidden) close();
  }
  $('#studio-close').onclick = close;
  modal.oncancel = event => { event.preventDefault(); close(); };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', close);
  document.body.appendChild(modal);
  modal.showModal();
}
