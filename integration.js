/* Khalid Store live catalogue, store settings and enquiry integration */
(function () {
  'use strict';
  var cfgUrl = window.KHALID_SUPABASE_URL;
  var cfgKey = window.KHALID_SUPABASE_ANON_KEY;
  var configured = cfgUrl && cfgKey && !String(cfgUrl).includes('YOUR-PROJECT') && !String(cfgKey).includes('YOUR_SUPABASE');
  var form = document.getElementById('storeEnquiryForm');
  var status = document.getElementById('storeEnquiryStatus');
  var waNumber = '923028923749';
  var fallbackProducts = document.getElementById('grid') ? document.getElementById('grid').innerHTML : '';
  var escapeHtml = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  };
  function makeWa(text) { return 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(text); }
  function setStatus(message, good) {
    if (!status) return;
    status.textContent = message;
    status.style.color = good ? '#9ce5d7' : '#ffd1d1';
  }
  function safeHttpUrl(value) {
    try { var u = new URL(value); return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : ''; }
    catch (_) { return ''; }
  }
  function applySettings(s) {
    if (!s) return;
    var name = s.store_name || 'Khalid Sanitary & Electrical Store';
    var phone = s.phone || '0302 8923749';
    waNumber = String(s.whatsapp || '923028923749').replace(/\D/g, '') || '923028923749';
    document.title = name + ' | Doaba, Charsadda';
    var address = document.getElementById('store-address');
    var hours = document.getElementById('store-hours');
    var phoneLink = document.getElementById('store-phone');
    var whatsappLink = document.getElementById('store-whatsapp');
    var mapLink = document.getElementById('store-map-link');
    var phoneCta = document.getElementById('store-call-cta');
    var waCta = document.getElementById('store-whatsapp-cta');
    if (address) address.textContent = s.address || '';
    if (hours) hours.textContent = s.hours || '';
    if (phoneLink) { phoneLink.href = 'tel:' + phone.replace(/[^+\d]/g, ''); phoneLink.textContent = phone; }
    if (whatsappLink) { whatsappLink.href = makeWa('Assalam-o-Alaikum, I want to contact Khalid Sanitary & Electrical Store.'); whatsappLink.textContent = 'WhatsApp +92 ' + waNumber.replace(/^92/, ''); }
    if (phoneCta) { phoneCta.href = 'tel:' + phone.replace(/[^+\d]/g, ''); phoneCta.textContent = 'Call ' + phone; }
    if (waCta) waCta.href = makeWa('Assalam-o-Alaikum, I want to ask about your products and prices.');
    if (mapLink && s.map_url) mapLink.href = safeHttpUrl(s.map_url) || mapLink.href;
    Array.prototype.forEach.call(document.querySelectorAll('a[data-wa]'), function (a) {
      var product = a.getAttribute('data-wa');
      a.href = makeWa(product ? 'Assalam-o-Alaikum, is ' + product + ' available? Please share current price and details.' : 'Assalam-o-Alaikum, I need a quotation for sanitary and electrical items.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }
  function renderProducts(items) {
    var grid = document.getElementById('grid');
    var chips = document.getElementById('chips');
    if (!grid || !chips) return;
    var categories = Array.from(new Set(items.map(function (p) { return p.category; }).filter(Boolean)));
    var active = 'All';
    function render() {
      chips.innerHTML = ['All'].concat(categories).map(function (c) {
        return '<button class="chip" aria-pressed="' + (active === c) + '" data-live-category="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>';
      }).join('');
      var visible = items.filter(function (p) { return active === 'All' || p.category === active; });
      grid.innerHTML = visible.length ? visible.map(function (p) {
        var price = p.price === null || p.price === undefined || p.price === '' ? 'Price on request' : 'Rs ' + Number(p.price).toLocaleString('en-PK');
        var stock = p.stock_status === 'out_of_stock' ? 'Out of stock' : p.stock_status === 'low_stock' ? 'Limited stock' : 'Available';
        var image = p.image_url ? 'background-image:linear-gradient(0deg,rgba(6,26,32,.10),rgba(6,26,32,.02)),url("' + escapeHtml(p.image_url) + '");background-size:cover;background-position:center;' : '';
        var color = p.stock_status === 'out_of_stock' ? '#b33b45' : p.stock_status === 'low_stock' ? '#9b6b18' : 'var(--aqua-ink)';
        return '<article class="item"><div class="sw" style="--c1:#E9EFF2;--c2:#91A7B4;' + image + '" role="img" aria-label="' + escapeHtml(p.name) + '"></div><small>' + escapeHtml(p.category) + '</small><h3>' + escapeHtml(p.name) + '</h3><small>' + escapeHtml(p.description || 'Contact the store for product specifications and availability.') + '</small><div class="pr">' + escapeHtml(price) + '</div><small style="font-weight:800;color:' + color + '">' + stock + '</small><div class="ln"><a href="' + makeWa('Assalam-o-Alaikum, I am interested in ' + p.name + '. Please share details and current availability.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div></article>';
      }).join('') : '<div class="shop-note" style="grid-column:1/-1">No products have been published yet. Please contact the store for product information.</div>';
    }
    chips.addEventListener('click', function (event) {
      var button = event.target.closest('[data-live-category]');
      if (button) { active = button.getAttribute('data-live-category'); render(); }
    });
    render();
  }

  if (!configured || !window.supabase || !window.supabase.createClient) {
    if (form) form.addEventListener('submit', function (event) {
      event.preventDefault();
      var n = document.getElementById('enquiryName').value.trim();
      var p = document.getElementById('enquiryPhone').value.trim();
      var m = document.getElementById('enquiryMessage').value.trim();
      if (!n || !p || !m) { setStatus('Please fill in all fields.', false); return; }
      window.open(makeWa('Website enquiry\nName: ' + n + '\nPhone: ' + p + '\nMessage: ' + m), '_blank', 'noopener');
      setStatus('WhatsApp message prepared. Connect Supabase to save enquiries in the admin inbox.', true);
    });
    return;
  }

  var client = window.supabase.createClient(cfgUrl, cfgKey);
  client.from('site_settings').select('*').eq('id', 1).maybeSingle().then(function (result) {
    if (!result.error && result.data) applySettings(result.data);
  }).catch(function () {});

  client.from('products').select('id,name,category,description,price,stock_status,image_url,sort_order').eq('is_active', true).order('sort_order', {ascending:true}).order('created_at', {ascending:false}).then(function (result) {
    if (result.error) { console.warn('Khalid store live catalogue:', result.error.message); return; }
    renderProducts(result.data || []);
  }).catch(function (error) { console.warn('Khalid store live catalogue unavailable:', error); });

  if (form) form.addEventListener('submit', async function (event) {
    event.preventDefault();
    var name = document.getElementById('enquiryName').value.trim();
    var phone = document.getElementById('enquiryPhone').value.trim();
    var message = document.getElementById('enquiryMessage').value.trim();
    var button = document.getElementById('enquirySubmit');
    if (!name || !phone || message.length < 3) { setStatus('Please enter your name, phone number and message.', false); return; }
    button.disabled = true; button.textContent = 'Sending…'; setStatus('', true);
    try {
      var result = await client.from('enquiries').insert({customer_name:name,phone:phone,message:message,status:'new'});
      if (result.error) throw result.error;
      form.reset(); setStatus('Thank you. Your enquiry has been sent to Khalid Sanitary Store.', true);
    } catch (error) {
      setStatus('Could not save your enquiry. Please contact us on WhatsApp instead.', false);
      console.error(error);
    } finally { button.disabled = false; button.textContent = 'Send enquiry'; }
  });
})();
