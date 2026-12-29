(() => {
  const $ = id => document.getElementById(id);
  const form = $('book');
  const load = () => JSON.parse(localStorage.getItem('fb_bookings') || '[]');

  // Prices set by the manager
  const prices = JSON.parse(localStorage.getItem('fb_prices'));
  if (prices) prices.forEach((p, i) => {
    $('room').options[i].value = p;
    document.querySelectorAll('.price')[i].textContent = `KSh ${p.toLocaleString()} per night`;
  });

  $('go').insertAdjacentHTML('beforebegin',
    '<label>Your name<input id="gname" required></label><label>Phone<input id="gphone" type="tel" required></label>');
  form.insertAdjacentHTML('afterend',
    '<p id="status" style="text-align:center;margin:18px"></p><p style="text-align:center"><input id="ref" placeholder="Booking number" style="padding:10px"> <button class="btn" id="track">Track booking</button></p>');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="pay" style="max-width:380px;width:92%;background:#fff;padding:26px;text-align:center;border-radius:8px"></dialog>');
  const pay = $('pay');
  let booking;

  function finish(method, code) {
    booking.method = method;
    booking.mpesa = code;
    localStorage.setItem('fb_bookings', JSON.stringify([...load(), booking]));
    pay.innerHTML = `<h3>Thank you for choosing us!</h3>
      <p>Your booking number is <b>${booking.ref}</b>.</p>
      <p>${method === 'M-Pesa' ? 'We will confirm your payment shortly.' : 'Please pay when you arrive.'}</p>
      <p>Karibu Favor B&amp;B.</p><button class="btn" id="done">Close</button>`;
    $('done').onclick = () => pay.close();
    form.reset();
    $('go').textContent = 'Request booking';
  }

  document.addEventListener('submit', e => {
    if (e.target !== form) return;
    e.preventDefault();
    e.stopPropagation();
    const nights = (new Date($('out').value) - new Date($('in').value)) / 86400000;
    if (!(nights > 0)) return $('status').textContent = 'Check out must be after check in.';
    $('status').textContent = '';
    booking = {
      ref: 'FB' + Date.now().toString().slice(-6),
      name: $('gname').value, phone: $('gphone').value,
      room: $('room').selectedOptions[0].text,
      from: $('in').value, to: $('out').value,
      total: nights * $('room').value,
      status: 'Received', paid: false
    };
    pay.innerHTML = `<h3>Payment</h3>
      <p>Total: <b>KSh ${booking.total.toLocaleString()}</b></p>
      <p>M-Pesa Till: <b>000000</b> (demo, do not send money)</p>
      <input id="code" placeholder="M-Pesa code" maxlength="10" style="width:100%;padding:10px">
      <p id="bad"></p>
      <button class="btn" id="mpesa">I have paid</button>
      <button class="btn" id="cash">Pay on arrival</button>
      <p><button id="cancel">Cancel</button></p>`;
    $('mpesa').onclick = () => {
      const code = $('code').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{10}$/.test(code)) return $('bad').textContent = 'Enter the 10-character M-Pesa code.';
      finish('M-Pesa', code);
    };
    $('cash').onclick = () => finish('Cash', '');
    $('cancel').onclick = () => pay.close();
    pay.showModal();
  }, true);

  $('track').onclick = () => {
    const found = load().find(b => b.ref === $('ref').value.trim().toUpperCase());
    $('status').textContent = found ? `${found.ref}: ${found.status}` : 'Booking not found.';
  };
})();