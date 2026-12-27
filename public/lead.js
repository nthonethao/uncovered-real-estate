// Short lead forms: check the fields, send, then thank the visitor in place
document.querySelectorAll('.lead-form').forEach(function (f) {
  f.noValidate = true;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = f.querySelector('.err'), b = f.querySelector('button'), label = b.textContent, bad = '';
    [].some.call(f.querySelectorAll('[required]'), function (i) {
      if (!i.value.trim()) bad = 'Please complete every field.';
      else if (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) bad = 'Please enter a valid email.';
      else if (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10) bad = 'Please enter a 10-digit mobile number.';
      if (bad) i.focus();
      return bad;
    });
    err.textContent = bad; if (bad) return;
    b.disabled = true; b.textContent = 'Sending';
    fetch(f.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; f.innerHTML = '<div class="thanks" role="status"><h2 tabindex="-1">I have it.</h2><p>' + (/VIP|Buyer|build/i.test(f.dataset.source || '') ? 'I read these myself. I will reach out within 24 hours.' : 'I will look at your home myself and reach out within 24 hours.') + '</p></div>'; f.querySelector('h2').focus(); })
      .catch(function () { b.disabled = false; b.textContent = label; err.textContent = 'That did not send. Please text me at 817-846-6827.'; });
  });
});
