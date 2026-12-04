/* ============================================================
   EmojiVault · Secure Messenger
   All client-side logic: navigation, encryption, decryption.
   ============================================================ */

// ============================================================
// GLOBAL STATE
// ============================================================
let CURRENT_KEY = "";       // Stores the active secret key
let keyVisible = false;     // Tracks whether key is shown on login

// ============================================================
// EMOJI ALPHABET (used as a 256-character byte map)
// ============================================================
const EMOJIS = ["😀","😃","😄","😁","😆","😅","😂","🤣","😊","😇","🙂","🙃","😉","😌","😍","🥰","😘","😗","😙","😚","😋","😛","😝","😜","🤪","🤨","🧐","🤓","😎","🥸","🤩","🥳","😏","😒","😞","😔","😟","😕","🙁","😣","😖","😫","😩","🥺","😢","😭","😤","😡","😠","🤬","🤯","😳","🥵","🥶","😱","😨","😰","😥","😓","🤗","🤔","🤭","🤫","🤥","😶","😐","😑","😬","🙄","😯","😦","😧","😮","😲","🥱","😴","🤤","😪","😵","🤐","🥴","🤢","🤮","🤧","😷","🤒","🤕","🤑","🤠","😈","👿","👹","👺","🤡","💩","👻","💀","💣","👽","👾","🤖","🎃","😺","😸","😹","😻","😼","😽","🙀","😿","😾","🐶","🐱","🐭","🐹","🐰","🦊","🦝","🐻","🐼","🦥","🦦","🦨","🦘","🦡","🐾","🦃","🐔","🐣","🐤","🐥","🐦","🐧","🦅","🦆","🦢","🦉","🦤","🦩","🦜","🐸","🐊","🐢","🦎","🐍","🐲","🐉","🦕","🦖","🐳","🐋","🐬","🦭","🐟","🐠","🐡","🦈","🐙","🐚","🐌","🦋","🐛","🐜","🐝","🐞","🦗","🦂","🦟","🦠","💐","🌸","💮","🏵","🌹","🥀","🌺","🌻","🌼","🌷","🌱","🌲","🌳","🌴","🌵","🌾","🌿","🍀","🍁","🍂","🍃","🍄","🍇","🍈","🍉","🍊","🍋","🍌","🍍","🥭","🍎","🍏","🍐","🍑","🍒","🍓","🥝","🍅","🥥","🥑","🍆","🥔","🥕","🌽","🥒","🥬","🥦","🧄","🧅","🥜","🌰","🍞","🥐","🥖","🥨","🥯","🥞","🧇","🧀","🍖","🍗","🥩","🥓","🍔","🍟","🍕","🌭","🥪","🌮","🌯","🥙","🥚","🍳","🥘","🍲","🥣","🥗","🍿","🧈","🧂","🥫","🍩","🍪","🍫","🍬","🍭","🍮"];

// Reverse lookup: emoji → byte index (0-255)
const EMOJI_MAP = new Map(EMOJIS.map((e, i) => [e, i]));

// ============================================================
// PAGE NAVIGATION
// ============================================================
/**
 * Shows the requested page and hides all others.
 * Also updates the key display in the headers.
 */
function navigateTo(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target page
  document.getElementById(pageId).classList.add('active');

  // Sync header key display on encrypt/decrypt pages
  const keyText = CURRENT_KEY ? 'KEY: ' + CURRENT_KEY : 'KEY: ---';
  if (pageId === 'pageEncrypt') document.getElementById('showKeyEnc').innerText = keyText;
  if (pageId === 'pageDecrypt') document.getElementById('showKeyDec').innerText = keyText;
}

// ============================================================
// KEY VISIBILITY TOGGLE (login page)
// ============================================================
function toggleKeyVisibility() {
  const inp = document.getElementById('keyInput');
  const icon = document.getElementById('keyEyeIcon');
  keyVisible = !keyVisible;
  if (keyVisible) {
    inp.style.webkitTextSecurity = 'none';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    inp.style.webkitTextSecurity = 'disc';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

// ============================================================
// LOGIN / LOGOUT
// ============================================================
function doLogin() {
  const k = document.getElementById('keyInput').value.trim();
  if (!k) {
    document.getElementById('loginError').innerText = 'Please enter a secret key.';
    return;
  }
  document.getElementById('loginError').innerText = '';
  CURRENT_KEY = k;

  // Reset key visibility to hidden
  keyVisible = false;
  const inp = document.getElementById('keyInput');
  inp.style.webkitTextSecurity = 'disc';
  const icon = document.getElementById('keyEyeIcon');
  icon.classList.remove('fa-eye-slash');
  icon.classList.add('fa-eye');

  // Navigate to Encrypt page
  navigateTo('pageEncrypt');
}

function doLogout() {
  CURRENT_KEY = "";
  document.getElementById('keyInput').value = "";
  document.getElementById('loginError').innerText = '';
  document.getElementById('showKeyEnc').innerText = 'KEY: ---';
  document.getElementById('showKeyDec').innerText = 'KEY: ---';
  navigateTo('pageLogin');
  document.getElementById('keyInput').focus();
}

// ============================================================
// EMOJI SEGMENTATION (handles multi-codepoint emojis)
// ============================================================
/**
 * Splits a string into individual grapheme clusters.
 * Falls back to Array.from if Intl.Segmenter is unavailable.
 */
function splitEmojis(str) {
  if (window.Intl && Intl.Segmenter) {
    const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return [...seg.segment(str)].map(s => s.segment);
  }
  return Array.from(str);
}

// ============================================================
// KEY DERIVATION (PBKDF2 → AES-CTR key)
// ============================================================
async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey(
    "raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt, iterations: 100000, hash: "SHA-256" },
    base,
    { name: "AES-CTR", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// ============================================================
// ENCRYPT MESSAGE → EMOJIS
// ============================================================
async function encryptMsg() {
  if (!CURRENT_KEY) {
    alert('Please unlock your vault first.');
    return;
  }
  let msg = document.getElementById('plainText').value;
  if (!msg) {
    alert('Type a message first');
    return;
  }
  document.getElementById('emojiOut').innerText = 'Encrypting...';
  try {
    // Random salt (16 bytes) + IV (16 bytes)
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveKey(CURRENT_KEY, salt);
    const data = new TextEncoder().encode(msg);
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-CTR", counter: iv, length: 64 }, key, data
    );

    // Combine salt + iv + ciphertext into one byte array
    const all = new Uint8Array(salt.length + iv.length + cipher.byteLength);
    all.set(salt, 0);
    all.set(iv, 16);
    all.set(new Uint8Array(cipher), 32);

    // Map each byte to an emoji
    let em = "";
    for (let b of all) {
      if (EMOJIS[b] === undefined) throw new Error('Missing emoji for byte ' + b);
      em += EMOJIS[b];
    }
    document.getElementById('emojiOut').innerText = em;
    document.getElementById('emojiIn').value = em; // Auto-fill decrypt box
  } catch (e) {
    document.getElementById('emojiOut').innerText = 'Failed: ' + e.message;
  }
}

// ============================================================
// DECRYPT EMOJIS → MESSAGE
// ============================================================
async function decryptMsg() {
  if (!CURRENT_KEY) {
    alert('Please unlock your vault first.');
    return;
  }
  let inp = document.getElementById('emojiIn').value.trim();
  if (!inp) {
    alert('Paste emojis first');
    return;
  }
  document.getElementById('plainOut').innerText = 'Decrypting...';
  try {
    // Split into individual emoji graphemes
    let chars = splitEmojis(inp).filter(c => EMOJI_MAP.has(c));
    if (chars.length < 33) {
      document.getElementById('plainOut').innerText =
        'Invalid code: Found ' + chars.length + ' emojis, need 33+';
      return;
    }

    // Convert emojis back to bytes
    let all = new Uint8Array(chars.map(c => EMOJI_MAP.get(c)));
    let salt  = all.slice(0, 16);
    let iv    = all.slice(16, 32);
    let cipher = all.slice(32);

    let key   = await deriveKey(CURRENT_KEY, salt);
    let plain = await crypto.subtle.decrypt(
      { name: "AES-CTR", counter: iv, length: 64 }, key, cipher
    );

    document.getElementById('plainOut').innerText =
      new TextDecoder('utf-8', { fatal: false }).decode(plain);
  } catch (e) {
    document.getElementById('plainOut').innerText = 'Decode failed: ' + e.message;
  }
}

// ============================================================
// UTILITIES — COPY, SHARE, CLEAR
// ============================================================
function copyText(id) {
  let t = document.getElementById(id).innerText;
  navigator.clipboard.writeText(t)
    .then(() => alert('Copied!'))
    .catch(() => alert('Copy failed'));
}

function shareWhatsApp() {
  let t = document.getElementById('emojiOut').innerText;
  if (t.includes('will appear') || t.includes('Encrypting') || t.includes('Failed')) {
    alert('Encrypt a message first');
    return;
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
}

function clearAll() {
  document.getElementById('plainText').value = "";
  document.getElementById('emojiIn').value = "";
  document.getElementById('emojiOut').innerText = "Your emojis will appear here…";
  document.getElementById('plainOut').innerText = "Your message will appear here…";
}

// ============================================================
// PREVENT CHROME PASSWORD MANAGER FROM FILLING KEY INPUT
// ============================================================
const keyInput = document.getElementById('keyInput');

keyInput.addEventListener('focus', () => {
  keyInput.removeAttribute('readonly');
});

keyInput.addEventListener('input', () => {
  document.getElementById('loginError').innerText = '';
});

keyInput.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

// Randomise the input name after load to further confuse autofill
setTimeout(() => {
  keyInput.setAttribute('autocomplete', 'off');
  keyInput.setAttribute('data-lpignore', 'true');
  keyInput.setAttribute('data-form-type', 'other');
  keyInput.setAttribute('name', 'vault-key-' + Math.random().toString(36).slice(2, 8));
}, 100);
