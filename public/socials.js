/* YWAM GP — our socials, and a QR code for each (Dec 2026, Uriah: "QR codes to our socials, telegram, etc").
   Shared by teams.html (a team's Resources) and portal.html (an applicant's Resources); plain script, one global scope.

   - gpSocKind(url): which platform an address is on — { id, icon, name } (Facebook, Instagram, YouTube, TikTok, Telegram,
     WhatsApp, else a website). Read from the address, so a portal admin only pastes the link.
   - gpQrSvg(text, size): an <svg> QR code for the text, or '' while the library is still loading — vendor/qrcode.js
     (qrcode-generator 1.4.4, MIT, Kazuhiko Arase) is fetched only the first time a QR code is wanted; gpQrLoad(cb) calls
     cb once it is in. Nothing is sent anywhere: the code is drawn on the phone. */
var GP_SOC_KINDS = [
  { id: 'facebook', icon: '📘', name: 'Facebook', re: /(^|\.)(facebook\.com|fb\.com|fb\.me|m\.me)$/ },
  { id: 'instagram', icon: '📸', name: 'Instagram', re: /(^|\.)(instagram\.com|instagr\.am)$/ },
  { id: 'youtube', icon: '▶️', name: 'YouTube', re: /(^|\.)(youtube\.com|youtu\.be)$/ },
  { id: 'tiktok', icon: '🎵', name: 'TikTok', re: /(^|\.)tiktok\.com$/ },
  { id: 'telegram', icon: '✈️', name: 'Telegram', re: /(^|\.)(t\.me|telegram\.me|telegram\.org)$/ },
  { id: 'whatsapp', icon: '💬', name: 'WhatsApp', re: /(^|\.)(wa\.me|whatsapp\.com)$/ }
];
function gpSocKind(url) {
  var host = '';
  try { host = new URL(url).hostname.toLowerCase(); } catch (e) {}
  for (var i = 0; i < GP_SOC_KINDS.length; i++) if (host && GP_SOC_KINDS[i].re.test(host)) return GP_SOC_KINDS[i];
  return { id: 'web', icon: '🌐', name: 'Website' };
}
var _gpQr = { loading: false, waits: [] };
function gpQrReady() { return typeof qrcode === 'function'; }
function gpQrLoad(cb) {
  if (gpQrReady()) { if (cb) cb(); return; }
  if (cb) _gpQr.waits.push(cb);
  if (_gpQr.loading) return;
  _gpQr.loading = true;
  var sc = document.createElement('script');
  sc.src = 'vendor/qrcode.js'; sc.setAttribute('data-optional', '1');
  sc.onload = function () { _gpQr.loading = false; var w = _gpQr.waits; _gpQr.waits = []; w.forEach(function (f) { try { f(); } catch (e) {} }); };
  sc.onerror = function () { _gpQr.loading = false; _gpQr.failed = true; sc.remove(); };
  document.head.appendChild(sc);
}
/* an SVG that scales to its box; dark modules on white with a quiet zone, so a camera reads it in either theme */
function gpQrSvg(text, label) {
  if (!gpQrReady() || !text) return '';
  try {
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    var q = qrcode(0, 'M'); q.addData(String(text)); q.make();
    var n = q.getModuleCount(), m = 4, size = n + m * 2, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    var lab = String(label || '').replace(/[<>&"]/g, '');
    return '<svg class="gpQr" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + lab + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="' + size + '" height="' + size + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  } catch (e) { return ''; }
}
