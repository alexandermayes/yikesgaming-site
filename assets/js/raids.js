// Raid facts from Big Yikes HQ, put over the ones this page was published with: progress and the last raid's classes on the home
// page, the next raid nights on /wow/. HQ reads Warcraft Logs and Raid-Helper every ten minutes. Anything missing or odd in the
// feed changes nothing, so the page always has something true on it.
(function () {
  var STATES = ['Down', 'In progress', 'Not yet'];
  function $(id) { return document.getElementById(id); }
  function el(tag, text, attrs) { var e = document.createElement(tag); if (text != null) e.textContent = text; for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function say(sel, text) { document.querySelectorAll(sel).forEach(function (e) { e.textContent = text; }); }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  // Only the raid this page is about, and never fewer bosses than it already shows.
  function progress(p) {
    var box = $('progress'), bosses = $('bosses');
    if (!box || !bosses || !p || p.raid !== box.getAttribute('data-raid') || !Array.isArray(p.bosses) || !p.bosses.length) return;
    var down = p.bosses.filter(function (b) { return b.state === 'Down'; }).length;
    if (p.bosses.some(function (b) { return !b.name || STATES.indexOf(b.state) < 0; }) || down !== p.down || p.bosses.length !== p.total) return;
    if (down < bosses.querySelectorAll('[data-state="Down"]').length) return;
    bosses.textContent = '';
    p.bosses.forEach(function (b) {
      var li = el('li', null, { 'data-state': b.state }), how = el('span');
      how.appendChild(el('span', b.state, { 'class': 'how' }));
      if (b.note) { how.appendChild(document.createTextNode(' ')); how.appendChild(el('small', b.note)); }
      li.appendChild(el('b', b.name)); li.appendChild(how); bosses.appendChild(li);
    });
    say('[data-climb-count], [data-raid-down]', down); say('[data-raid-total]', p.total);
    $('progress-lead').textContent = (p.close && p.close.name ? "We're closest to killing " + p.close.name + ', with a best pull of ' + p.close.left + '%. ' : '') + 'This is from our logs on ' + p.last + '.';
    document.dispatchEvent(new CustomEvent('by:bosses'));
    if (!p.size || !Array.isArray(p.classes)) return;
    say('[data-raid-night]', p.night); say('[data-raid-size]', p.size); say('[data-raid-tanks]', p.tanks); say('[data-raid-healers]', p.healers); say('[data-raid-damage]', p.damage);
    p.classes.forEach(function (c) {
      var dd = document.querySelectorAll('[data-class="' + String(c.name).replace(/[^A-Za-z ]/g, '') + '"] dd');
      if (dd.length === 2) { dd[0].textContent = c.had; dd[1].textContent = c.missing; }
    });
  }

  // Start times are shown in the guild's own time zone, the same as everywhere else on the site.
  function when(at, o) { o.timeZone = 'America/Los_Angeles'; return new Intl.DateTimeFormat('en-US', o).format(at * 1000); }
  function clock(at) {
    var t = when(at, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).replace(':00', '').replace(/\s*([AP])M/, function (_, l) { return l.toLowerCase() + 'm'; });
    return t;
  }
  function nights(rows) {
    var body = document.querySelector('.nights tbody');
    rows = (Array.isArray(rows) ? rows : []).filter(function (n) { return n && n.at > 0 && Array.isArray(n.raids) && n.raids.length; });
    if (!body || !rows.length) return;
    body.textContent = '';
    rows.forEach(function (n) {
      var tr = el('tr');
      tr.appendChild(el('th', when(n.at, { weekday: 'long', month: 'long', day: 'numeric' }), { scope: 'row' }));
      tr.appendChild(el('td', clock(n.at))); tr.appendChild(el('td', list(n.raids))); body.appendChild(tr);
    });
    $('nights-from').hidden = false;
  }

  window.BYRaids = { progress: progress, nights: nights };
})();
