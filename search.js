/* ===== Search: finds matching items on the page, otherwise shows "Not found" ===== */
(function () {

  var items = [
    { type: 'Semester', els: ['apDiv1'] },
    { type: 'Semester', els: ['apDiv2'] },
    { type: 'Semester', els: ['apDiv3'] },
    { type: 'Semester', els: ['apDiv4'] },
    { type: 'Course', els: ['apDiv5',  'apDiv13'] },
    { type: 'Course', els: ['apDiv6',  'apDiv12'] },
    { type: 'Course', els: ['apDiv7',  'apDiv17'] },
    { type: 'Course', els: ['apDiv8',  'apDiv14'] },
    { type: 'Course', els: ['apDiv9',  'apDiv15'] },
    { type: 'Course', els: ['apDiv10', 'apDiv16'] }
  ];
  var menu = document.querySelectorAll('.navbar .menuitem1, .navbar .dropbtn, .navbar .menuitem4, .navbar .menuitem5');

  function clean(t) { return t.replace(/\s+/g, ' ').replace('\u25BC', '').trim(); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  var index = [];
  items.forEach(function (it) {
    var nodes = it.els.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!nodes.length) return;
    index.push({ type: it.type, title: clean(nodes[0].textContent), text: clean(nodes.map(function (n) { return n.textContent; }).join(' ')), nodes: nodes });
  });
  Array.prototype.forEach.call(menu, function (m) {
    index.push({ type: 'Menu', title: clean(m.textContent), text: clean(m.textContent), nodes: [m] });
  });

  var input = document.getElementById('searchitem');
  var btn = document.getElementById('searchbtn');
  var box = document.getElementById('searchresults');

  function clearHits() {
    Array.prototype.forEach.call(document.querySelectorAll('.search-hit'), function (e) { e.classList.remove('search-hit'); });
  }
  function highlight(nodes) {
    clearHits();
    nodes.forEach(function (n) { n.classList.add('search-hit'); });
    if (nodes[0] && nodes[0].scrollIntoView) nodes[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(clearHits, 3500);
  }

  function doSearch() {
    var q = input.value.trim();
    clearHits();
    if (!q) {
      box.innerHTML = '<div class="sr-head">Search</div><div class="sr-none">Please enter a keyword.</div>';
      box.classList.add('open');
      return;
    }
    var lq = q.toLowerCase();
    var results = index.filter(function (e) { return e.text.toLowerCase().indexOf(lq) !== -1; });

    if (!results.length) {
      box.innerHTML = '<div class="sr-head">Results for &ldquo;' + esc(q) + '&rdquo;</div><div class="sr-none">Not found.</div>';
      box.classList.add('open');
      return;
    }
    var re = new RegExp('(' + escRe(q) + ')', 'ig');
    var html = '<div class="sr-head">' + results.length + ' result' + (results.length > 1 ? 's' : '') + ' found for &ldquo;' + esc(q) + '&rdquo;</div>';
    results.forEach(function (r, i) {
      html += '<button type="button" class="sr-item" data-i="' + i + '"><span class="sr-type">' + r.type + '</span>' +
              esc(r.title).replace(re, '<mark>$1</mark>') + '</button>';
    });
    box.innerHTML = html;
    box.classList.add('open');
    box._results = results;
  }

  btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
  input.addEventListener('input', function () { if (!input.value.trim()) { box.classList.remove('open'); clearHits(); } });

  box.addEventListener('click', function (e) {
    var b = e.target.closest('.sr-item');
    if (b && box._results) {
      box.classList.remove('open');
      highlight(box._results[+b.getAttribute('data-i')].nodes);
    }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.search')) box.classList.remove('open');
  });
})();

(function () {
  var overlay = document.getElementById('authOverlay');
  var pages = { signup: document.getElementById('signupPage'), signin: document.getElementById('loginPage') };

  function show(which) {
    pages.signup.classList.toggle('active', which === 'signup');
    pages.signin.classList.toggle('active', which === 'signin');
    document.getElementById(which === 'signup' ? 'signupName' : 'loginEmail').focus();
  }
  function open() { overlay.classList.add('open'); show('signup'); }
  function close() { overlay.classList.remove('open'); }

  document.getElementById('loginBtn').addEventListener('click', open);
  document.getElementById('authClose').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.getElementById('gotoSignin').addEventListener('click', function () { show('signin'); });
  document.getElementById('gotoSignup').addEventListener('click', function () { show('signup'); });

  Array.prototype.forEach.call(document.querySelectorAll('.eye'), function (b) {
    b.addEventListener('click', function () {
      var inp = document.getElementById(b.getAttribute('data-target'));
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  function msg(id, text, ok) { var m = document.getElementById(id); m.textContent = text; m.className = 'form-msg ' + (ok ? 'ok' : 'err'); }

  document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    msg('loginMsg', 'Signed in successfully (demo – no server).', true);
  });
  document.getElementById('signupForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = document.getElementById('signupPass').value;
    if (p.length < 6) { msg('signupMsg', 'Password must be at least 6 characters.', false); return; }
    msg('signupMsg', 'Account created! Taking you to Sign In...', true);
    setTimeout(function () { show('signin'); msg('signupMsg', '', true); }, 1200);
  });
})();
