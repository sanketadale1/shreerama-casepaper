/* श्रीरमा केस पेपर — Android / web platform layer.
   Replaces the Claude runtime: Firebase login + Firestore database, PDF/backup saving via Android share sheet. */
(function () {
  var cfg = window.FIREBASE_CONFIG || {};
  var ok = !!(cfg.apiKey && cfg.projectId && !/PASTE/i.test(cfg.apiKey));
  var N = window.CapNative;
  var native = !!(N && N.Capacitor && N.Capacitor.isNativePlatform());
  var ready, readyP = new Promise(function (r) { ready = r; });
  var fs = null;

  if (ok) {
    firebase.initializeApp(cfg);
    fs = firebase.firestore();
    fs.enablePersistence({ synchronizeTabs: true }).catch(function () {});
  }

  // ---------- login screen ----------
  var css = document.createElement('style');
  css.textContent = '#login{position:fixed;inset:0;z-index:100;background:#1f4d3a;display:flex;align-items:center;justify-content:center;padding:20px}' +
    '#login[hidden]{display:none}#login form{background:#fff;color:#17211c;border-radius:18px;padding:26px 22px;width:min(400px,100%);display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 60px #0005}' +
    '#login img{width:84px;height:84px;border-radius:50%;align-self:center}#login h2{text-align:center;font:700 24px Mukta,sans-serif;color:#7a2e3b;margin:0}' +
    '#login p{margin:0;text-align:center;color:#5a6a61;font-size:15px}#login label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:#5a6a61}' +
    '#login input{min-height:48px;border:1px solid #cfd8d2;border-radius:10px;padding:8px 12px;font-size:17px;color:#17211c;background:#fff}' +
    '#login button{min-height:50px;border:0;border-radius:12px;background:#d9801a;color:#fff;font:700 18px Mukta,sans-serif}' +
    '#login .lk{background:none;color:#1f4d3a;font-size:15px;min-height:40px;font-weight:500}#login .er{color:#b3261e;font-size:15px;text-align:center;min-height:20px}';
  document.head.appendChild(css);
  var ov = document.createElement('div');
  ov.id = 'login';
  ov.innerHTML = '<form autocomplete="on"><img id="llogo" alt=""><h2>श्रीरमा आयुर्वेद</h2><p>केस पेपर — टीम लॉगिन</p>' +
    (ok ? '<label>ई-मेल<input id="lem" type="email" autocomplete="username" required></label><label>पासवर्ड<input id="lpw" type="password" autocomplete="current-password" required></label>' +
      '<button type="submit" id="lgo">लॉगिन करा</button><button type="button" class="lk" id="lfg">पासवर्ड विसरलात?</button><div class="er" id="ler"></div>'
      : '<div class="er">सेटअप बाकी आहे: firebase-config.js मध्ये Firebase माहिती भरा (मार्गदर्शक पहा).</div>') +
    '</form>';
  document.body.appendChild(ov);
  setTimeout(function () { var l = document.getElementById('hlogo'), m = document.getElementById('llogo'); if (l && m) m.src = l.src; }, 0);

  var msg = function (t) { var e = document.getElementById('ler'); if (e) e.textContent = t; };
  var errMr = function (e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'ई-मेल किंवा पासवर्ड चुकीचा आहे.';
    if (/too-many-requests/.test(c)) return 'खूप प्रयत्न झाले. थोड्या वेळाने पुन्हा करा.';
    if (/network/.test(c)) return 'इंटरनेट जोडणी तपासा.';
    return 'लॉगिन अयशस्वी (' + c + ')';
  };

  if (ok) {
    ov.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); msg('लॉगिन होत आहे…');
      var em = document.getElementById('lem').value.trim(), pw = document.getElementById('lpw').value;
      firebase.auth().signInWithEmailAndPassword(em, pw).then(function () { msg(''); }).catch(function (er) { msg(errMr(er)); });
    });
    document.getElementById('lfg').addEventListener('click', function () {
      var em = document.getElementById('lem').value.trim();
      if (!em) { msg('आधी ई-मेल लिहा.'); return; }
      firebase.auth().sendPasswordResetEmail(em).then(function () { msg('पासवर्ड बदलण्याची लिंक ई-मेलवर पाठवली.'); }).catch(function (er) { msg(errMr(er)); });
    });
    var started = false;
    firebase.auth().onAuthStateChanged(function (u) {
      if (u) {
        ov.hidden = true;
        var w = document.getElementById('who'); if (w) w.textContent = u.email;
        if (!started) { started = true; ready(); }
      } else {
        if (started) { location.reload(); return; }
        ov.hidden = false;
      }
    });
  }

  // logout button in header
  setTimeout(function () {
    var setb = document.getElementById('setb'); if (!setb || !ok) return;
    var b = document.createElement('button');
    b.className = 'hbtn'; b.id = 'logout'; b.innerHTML = 'बाहेर पडा<small id="who" style="display:block;font-size:10px;opacity:.8"></small>';
    b.addEventListener('click', function () { firebase.auth().signOut(); });
    setb.parentNode.insertBefore(b, setb.nextSibling);
    var u = firebase.auth().currentUser; if (u) document.getElementById('who').textContent = u.email;
  }, 0);

  // ---------- file saving (PDF, backup) ----------
  function toBytes(data) {
    if (typeof data === 'string') return new TextEncoder().encode(data);
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    return new Uint8Array(data.buffer || data);
  }
  function b64(bytes) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  }
  async function saveFile(o) {
    var bytes = toBytes(o.data), name = String(o.filename || 'file').replace(/[\\/:*?"<>|\s]+/g, '_');
    if (native) {
      var r = await N.Filesystem.writeFile({ path: name, data: b64(bytes), directory: N.Directory.Cache });
      try { await N.Share.share({ title: name, files: [r.uri], dialogTitle: 'प्रिंट / WhatsApp / सेव्ह' }); }
      catch (e) { if (/cancel/i.test(String(e && e.message || e))) throw { code: 'declined' }; throw e; }
      return { status: 'saved' };
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes]));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    return { status: 'saved' };
  }

  // ---------- links (WhatsApp etc.) open outside the app ----------
  if (native) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="http"]');
      if (a) { e.preventDefault(); window.location.href = a.href; }
    }, true);
    N.App.addListener('backButton', function () {
      if (!(window.__onBack && window.__onBack())) N.App.exitApp();
    });
  }

  // ---------- the same interface the app used inside Claude ----------
  window.claude = {
    use: async function (name) {
      if (name === 'db') { if (!ok) return null; await readyP; return fs; }
      if (name === 'downloads') return { save: saveFile };
      return null; // voice typing: use the Android keyboard's mic
    }
  };
})();
