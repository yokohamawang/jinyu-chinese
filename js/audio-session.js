/* Recover Safari's page audio session before a new playback request. */
(function () {
  'use strict';
  var needsReconnect = true;
  var microphoneStreams = new Set(), pendingMicrophones = 0, captureGeneration = 0, microphoneWatch = null;
  var externalCaptures = new Set();
  function pruneMicrophones() {
    microphoneStreams.forEach(function (stream) {
      if (stream.getTracks().every(function (track) { return track.readyState === 'ended'; })) microphoneStreams.delete(stream);
    });
    if (!microphoneStreams.size && microphoneWatch !== null) {
      clearInterval(microphoneWatch); microphoneWatch = null;
    }
  }
  function otherMicrophoneActive() {
    var resources = window.KP134 && window.KP134.audioResources();
    return resources && (resources.microphoneStreams || resources.pendingMicrophones);
  }
  function restoreAfterRecording() {
    pruneMicrophones();
    if (pendingMicrophones || microphoneStreams.size || externalCaptures.size || otherMicrophoneActive()) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
  }
  function releaseMicrophone(stream) {
    if (stream) { stream.getTracks().forEach(function (track) { track.stop(); }); microphoneStreams.delete(stream); }
    restoreAfterRecording();
  }
  function getMicrophone(constraints) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('microphone_unavailable'));
    var generation = captureGeneration;
    pendingMicrophones++;
    try {
      // Safari rejects audio capture while the page explicitly requests playback.
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
      return Promise.resolve(navigator.mediaDevices.getUserMedia(constraints || {audio:true})).then(function (stream) {
        pendingMicrophones--;
        if (generation !== captureGeneration) {
          releaseMicrophone(stream);
          throw new DOMException('Recording view closed', 'AbortError');
        }
        microphoneStreams.add(stream);
        stream.getTracks().forEach(function (track) { track.addEventListener('ended', restoreAfterRecording); });
        // Legacy recorders call track.stop(), which does not emit an ended event.
        if (microphoneWatch === null) microphoneWatch = setInterval(function () {
          pruneMicrophones();
          if (!microphoneStreams.size) restoreAfterRecording();
        }, 250);
        return stream;
      }, function (error) { pendingMicrophones--; restoreAfterRecording(); throw error; });
    } catch (error) { pendingMicrophones--; restoreAfterRecording(); return Promise.reject(error); }
  }
  function beginCapture() {
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    var active = true;
    function release() {
      if (!active) return;
      active = false; externalCaptures.delete(release); restoreAfterRecording();
    }
    externalCaptures.add(release);
    return release;
  }
  function createRecorder(stream) {
    var Recorder = window.MediaRecorder;
    var mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(function (type) {
      return Recorder.isTypeSupported && Recorder.isTypeSupported(type);
    });
    return mime ? new Recorder(stream, {mimeType:mime}) : new Recorder(stream);
  }
  function microphoneErrorMessage(error) {
    if (error && error.name === 'NotAllowedError') return 'マイクの使用が許可されていません。Safariのサイト設定でマイクを許可して、もう一度押してください。';
    if (error && error.name === 'NotFoundError') return 'マイクが見つかりません。接続を確認して、もう一度押してください。';
    return '録音を開始できませんでした。もう一度、録音ボタンを押してください。';
  }
  function preparePlayback() {
    var session = navigator.audioSession;
    if (!session) return;
    var hadMicrophones = microphoneStreams.size;
    pruneMicrophones();
    if (hadMicrophones && !microphoneStreams.size) restoreAfterRecording();
    if (pendingMicrophones || microphoneStreams.size || externalCaptures.size) return;
    var resources = window.KP134 && window.KP134.audioResources();
    if (resources && (resources.microphoneStreams || resources.pendingMicrophones)) return;
    // Never switch the session away from an active recording in another feature.
    if (session.type === 'play-and-record') return;
    try {
      // Reassigning the same category does not repair a stale Safari session.
      // Do this only on a new playback after a page lifecycle transition.
      if (needsReconnect && session.type === 'playback') session.type = 'auto';
      if (session.type !== 'playback') session.type = 'playback';
      needsReconnect = false;
    } catch (error) {
      console.warn('[Koepanda] audio session unavailable:', error.name);
    }
  }
  var stopMandarin = null;
  function speakMandarin(text, callbacks) {
    var synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) throw new Error('unsupported');
    if (stopMandarin) stopMandarin();
    // Town replaces its previous utterance synchronously before this call.
    // A second cancel on the same tap can disrupt the new stage on WebKit.
    else if (!callbacks.immediate) synth.cancel();

    var utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = callbacks.rate ?? 0.82;
    var voices = synth.getVoices();
    utterance.voice = voices.find(function (voice) {
      return /^zh[-_](CN|Hans)/i.test(voice.lang);
    }) || voices.find(function (voice) {
      return /^zh([-_]|$)/i.test(voice.lang);
    }) || null;

    var finished = false;
    function finish(callback) {
      if (finished) return;
      finished = true;
      stopMandarin = null;
      if (callback) callback();
    }
    function stop(options) {
      if (finished) return false;
      // Town answers can queue behind an active prompt fragment without racing
      // WebKit's asynchronous native cancellation. Suppress the old callbacks.
      if (options?.drain && !synth.paused && (synth.speaking || synth.pending)) {
        finish();
        return true;
      }
      finish(callbacks.onEnd);
      synth.cancel();
      return false;
    }
    utterance.onstart = function () {
      if (!finished && callbacks.onStart) callbacks.onStart();
    };
    if (callbacks.onBoundary) {
      utterance.onboundary = function (event) {
        if (!finished) callbacks.onBoundary(event);
      };
    }
    utterance.onend = function () { finish(callbacks.onEnd); };
    utterance.onerror = function (event) {
      if (callbacks.onNativeError) finish(function () { callbacks.onNativeError(event?.error); });
      else finish(callbacks.onError);
    };
    stopMandarin = stop;
    try {
      preparePlayback();
      if (!callbacks.immediate || synth.paused) synth.resume();
      window.KP_TEACHER_SPEECH?.bind(utterance);
      synth.speak(utterance);
    } catch (error) {
      finish();
      throw error;
    }
    return stop;
  }
  // Around the existing one-utterance player. Used by flows that must advance
  // even if the platform loses a start/end callback. Never replay after start.
  function speakMandarinWithRecovery(text, options) {
    var synth = window.speechSynthesis;
    var nativeStop = null, timer = null, probe = null;
    var attempt = 0, generation = 0, playing = false, closed = false;
    var errors = [];
    function errorCode(code) {
      var supported = ['canceled','interrupted','audio-busy','audio-hardware','network','synthesis-unavailable','synthesis-failed',
        'language-unavailable','voice-unavailable','text-too-long','invalid-argument','not-allowed'];
      return supported.includes(code) ? 'native-' + code : 'native-error';
    }
    var size = Array.from(text).filter(function (c) { return /\p{Script=Han}/u.test(c); }).length;
    var finishLimit = Math.min(10000, Math.max(6500, 4900 + size * 350));
    function clean(cancel) {
      generation++;
      clearTimeout(timer);
      clearTimeout(probe);
      var old = nativeStop;
      nativeStop = null;
      if (cancel && old) old();
      return Boolean(old);
    }
    function done(failed, cancel, reason) {
      if (closed) return;
      closed = true;
      clean(cancel);
      if (reason) errors.push(reason);
      options.onResult({failure: failed, started: playing, failurePath: failed ? errors.join('/') : ''});
    }
    function begin() {
      if (closed) return;
      var mine = ++generation;
      attempt++;
      var current = function () { return !closed && mine === generation; };
      function fail(reason) {
        if (!current()) return;
        if (!playing && attempt === 1) {
          // A wedged prompt can strand a queued utterance. Reset once and give
          // the platform a turn before starting a fresh utterance.
          errors.push(reason);
          var cancelled = clean(true);
          if (!cancelled && (synth?.speaking || synth?.pending)) synth.cancel();
          needsReconnect = true;
          timer = setTimeout(begin, 140);
        } else done(true, true, reason);
      }
      timer = setTimeout(function () { fail('no-start'); }, attempt === 1 && options.queued ? 1750 : 2150);
      try {
        var stop = speakMandarin(text, {
          immediate: true, rate: options.rate,
          onStart: function () {
            if (!current() || playing) return;
            playing = true;
            clearTimeout(timer);
            timer = setTimeout(function () { fail('no-end'); }, finishLimit);
            options.onStart();
            var idle = 0;
            function check() {
              if (!current()) return;
              idle = !synth.speaking && !synth.pending && !synth.paused ? idle + 1 : 0;
              // Do not cancel output that the engine still reports as active.
              // Two idle samples cover a lost end event without a long pause.
              if (idle >= 2) done(false, true);
              else probe = setTimeout(check, 220);
            }
            probe = setTimeout(check, Math.max(750, size * 190));
          },
          onEnd: function () { if (current()) done(!playing, false, playing ? '' : 'end-before-start'); },
          onNativeError: function (code) { fail(errorCode(code)); }
        });
        if (current()) nativeStop = stop;
      } catch (_) { fail('speak-error'); }
    }
    begin();
    return function () {
      if (closed) return;
      closed = true;
      clean(true);
    };
  }
  var feedbackContext;
  function playCorrectAnswer() {
    var Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      preparePlayback();
      if (!feedbackContext || feedbackContext.state === 'closed') feedbackContext = new Audio();
      var ctx = feedbackContext;
      function play() {
        if (document.hidden || ctx.state !== 'running') return;
        var start = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach(function (frequency, index) {
          var at = start + index * 0.085;
          var note = ctx.createOscillator();
          var gain = ctx.createGain();
          note.frequency.value = frequency;
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(0.08, at + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
          note.connect(gain);
          gain.connect(ctx.destination);
          note.onended = function () { note.disconnect(); gain.disconnect(); };
          note.start(at);
          note.stop(at + 0.17);
        });
      }
      if (ctx.state === 'running') play();
      else ctx.resume().then(play).catch(function () {});
    } catch (_) { /* Sound is optional on devices without audio playback. */ }
  }
  function reconnectOnNextPlay() { needsReconnect = true; }
  window.addEventListener('pageshow', reconnectOnNextPlay);
  window.addEventListener('focus', reconnectOnNextPlay);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) reconnectOnNextPlay();
  });
  // Includes reference clips and recorded-voice playback in standalone pages.
  document.addEventListener('play', preparePlayback, true);
  window.addEventListener('pagehide', function () {
    captureGeneration++;
    Array.from(externalCaptures).forEach(function (release) { release(); });
    Array.from(microphoneStreams).forEach(releaseMicrophone);
  });
  window.KP_AUDIO_SESSION = { playCorrectAnswer: playCorrectAnswer, speakMandarin: speakMandarin, speakMandarinWithRecovery: speakMandarinWithRecovery, preparePlayback: preparePlayback, getMicrophone: getMicrophone, releaseMicrophone: releaseMicrophone, createRecorder: createRecorder, microphoneErrorMessage: microphoneErrorMessage, beginCapture: beginCapture };
})();
