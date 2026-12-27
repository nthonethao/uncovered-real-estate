// uN-COVERED™ intake flow
(function () {
  var form = document.getElementById('intake');
  var panels = [].slice.call(form.querySelectorAll('.step-panel'));
  var chooser = panels.filter(function (p) { return p.dataset.step === 'choose'; })[0];
  var done = panels.filter(function (p) { return p.dataset.step === 'done'; })[0];
  var nextBtn = document.getElementById('next'), backBtn = document.getElementById('back');
  var err = document.getElementById('err'), prog = document.getElementById('prog'), count = document.getElementById('count');
  var visual = document.getElementById('visual'), foot = document.getElementById('foot');
  var path = new URLSearchParams(location.search).get('path');
  var flow = [], idx = 0;

  function build() {
    var want = path === 'both' ? ['seller', 'buyer'] : [path];
    flow = [];
    want.forEach(function (w) { panels.forEach(function (p) { if (p.dataset.path === w) flow.push(p); }); });
    panels.forEach(function (p) { if (p.dataset.path === 'all') flow.push(p); });
    document.getElementById('pathField').value = path;
    document.getElementById('subj').value = 'New uN-COVERED ' + path.toUpperCase() + ' intake';
    prog.innerHTML = flow.map(function () { return '<b></b>'; }).join('');
  }
  function show(p) {
    panels.forEach(function (x) { x.classList.remove('active'); });
    p.classList.add('active');
    if (p.dataset.img) visual.style.backgroundImage = 'url(' + p.dataset.img + ')';
    err.textContent = '';
    var h = p.querySelector('.q'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  function render() {
    if (!path) { show(chooser); backBtn.style.visibility = 'hidden'; nextBtn.textContent = 'Continue'; count.textContent = ''; return; }
    show(flow[idx]);
    backBtn.style.visibility = 'visible';
    [].forEach.call(prog.children, function (b, i) { b.classList.toggle('on', i <= idx); });
    var label = path === 'seller' ? 'Seller' : path === 'buyer' ? 'Buyer' : 'Your Experience';
    count.textContent = label + ' · ' + (idx + 1) + ' of ' + flow.length;
    var last = idx === flow.length - 1;
    nextBtn.textContent = last ? (path === 'buyer' ? 'Begin My Experience' : "Reveal My Home's Value") : 'Continue';
    nextBtn.className = 'btn ' + (last ? 'berry' : 'solid');
  }
  function valid(p) {
    var req = p.querySelectorAll('[required]'), seen = {};
    for (var i = 0; i < req.length; i++) {
      var el = req[i];
      if (el.type === 'radio') {
        if (seen[el.name]) continue; seen[el.name] = 1;
        if (!form.querySelector('input[name="' + el.name + '"]:checked')) return 'Please choose an option.';
      } else if (!el.value.trim()) { el.focus(); return 'Please complete every field.'; }
      else if (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value)) { el.focus(); return 'Please enter a valid email.'; }
      else if (el.type === 'tel' && el.value.replace(/\D/g, '').length < 10) { el.focus(); return 'Please enter a valid mobile number.'; }
    }
    var pri = p.querySelectorAll('input[name="seller_priorities"]:checked').length;
    if (pri > 2) return 'Please choose up to two.';
    return '';
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'path_choice') { path = e.target.value; idx = 0; build(); history.replaceState(null, '', '?path=' + path); render(); }
  });
  nextBtn.addEventListener('click', function () {
    if (!path) { err.textContent = 'Please choose an option.'; return; }
    var msg = valid(flow[idx]); if (msg) { err.textContent = msg; return; }
    if (idx < flow.length - 1) { idx++; render(); return; }
    submit();
  });
  backBtn.addEventListener('click', function () {
    if (idx > 0) { idx--; render(); } else { path = null; history.replaceState(null, '', location.pathname); render(); }
  });
  function submit() {
    // only send panels in this path
    var data = new FormData();
    var keep = ['_subject', '_template', '_captcha', '_honey', 'path'];
    keep.forEach(function (k) { var el = form.querySelector('[name="' + k + '"]'); if (el) data.append(k, el.value); });
    flow.forEach(function (p) {
      p.querySelectorAll('input,select,textarea').forEach(function (el) {
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        if (el.name) data.append(el.name, el.value);
      });
    });
    nextBtn.disabled = true; nextBtn.textContent = 'Sending…';
    var action = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
    fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; finish(); })
      .catch(function () { nextBtn.disabled = false; nextBtn.textContent = 'Try Again'; err.textContent = "Something went wrong. Please text 817.846.6827 and I'll take care of you personally."; });
  }
  function finish() {
    var pref = (form.querySelector('input[name="contact_pref"]:checked') || {}).value || 'Text';
    document.getElementById('doneMsg').textContent = 'I’ll personally ' + (pref === 'Email' ? 'email' : pref === 'Call' ? 'call' : 'text') + ' you within 24 hours' + (path === 'buyer' ? ' with your first curated homes.' : ' with your private valuation and next steps.');
    foot.style.display = 'none'; prog.style.display = 'none'; count.textContent = '';
    show(done);
  }
  if (path && ['buyer', 'seller', 'both'].indexOf(path) > -1) build(); else path = null;
  render();
})();
