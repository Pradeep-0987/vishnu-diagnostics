(function(){
  const API = '/api/chatbot/message';
  function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
  function createUI(){
    const fab = el('button','chatbot-fab','💬'); fab.title='Chat with us';
    const win = el('div','chatbot-window'); win.style.display='none';
    win.innerHTML = `<div class="chatbot-header"><div class="title">Vishnu Bot</div><div style="margin-left:auto;cursor:pointer" id="chatbot-close">✕</div></div><div class="chatbot-body" id="chat-body"><div class="chatbot-empty">Hi! I can help with bookings, tests, reports and offers. Ask me anything about Vishnu Diagnostics.</div></div><div class="chatbot-footer"><input id="chat-input" class="chatbot-input" placeholder="Type a message…"/><button id="chat-send" class="chatbot-send">Send</button></div>`;
    document.body.appendChild(fab); document.body.appendChild(win);
    return {fab,win};
  }
  function escapeHtml(str){
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addMessage(container, text, who){
    const m = document.createElement('div');
    m.className = 'msg ' + (who==='user'?'user':'bot');
    if(who === 'bot'){
      // Preserve line breaks for bot messages and escape HTML
      const safe = escapeHtml(text || '');
      m.innerHTML = safe.replace(/\n/g, '<br>');
    } else {
      // user messages remain plain text
      m.textContent = text;
    }
    container.appendChild(m); container.scrollTop = container.scrollHeight; return m;
  }
  function saveHistory(key, history){
    try{ localStorage.setItem(key, JSON.stringify(history||[])); }catch(e){}
  }
  function loadHistory(key){
    try{ const v = localStorage.getItem(key); return v?JSON.parse(v):[]; }catch(e){ return []; }
  }
  function addLoading(container){ const m = document.createElement('div'); m.className='msg bot loading'; m.textContent='Typing…'; container.appendChild(m); container.scrollTop=container.scrollHeight; return m; }
  function normalize(text){
    if(!text || typeof text !== 'string') return '';
    let s = text.toLowerCase().trim();
    s = s.replace(/[^a-z0-9\s]/g, ' ');
    s = s.replace(/(.)\1{2,}/g, '$1$1');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function fallbackReply(message){
    const msg = normalize(message);
    // Greeting fallback (if API unavailable)
    if(/\b(hi|hello|hey|hlo|hii|good morning|good afternoon|good evening|namaste)\b/.test(msg)){
      return "Hello! I’m Vishnu Bot 👋. I can help you with test booking, available tests, reports, timings, and support. What would you like to know?";
    }
    // Removed old hardcoded TEST LIST summary to ensure backend answers are always used
    if(/\b(book|booking|how to book|book a test|schedule|appointment|reserve)\b/.test(msg)) return 'To book a test, go to the Book a Test section, choose your required test(s), select date and time, and confirm your booking.';
    if(/\b(report|reports|my report|results|download report|test result)\b/.test(msg)) return 'You can check your reports in the My Reports section. If you face any issue, please contact the diagnostic centre.';
    if(/\b(coupon|offer|discount)\b/.test(msg)) return 'We support coupons — try entering your coupon code in the booking form. Admins can create coupons from the dashboard.';
    if(/\b(admin|dashboard|upload)\b/.test(msg)) return 'Staff can use the Admin dashboard (admin.html) to manage tests, upload reports, and view bookings.';
    if(/\b(payment|pay|razorpay)\b/.test(msg)) return 'Payments are currently accepted at the centre or via manual methods. Online gateway was removed; contact support for assistance.';
    return "I can help with test booking, available tests, reports, timings, and support. Could you please rephrase your question?";
  }
  function init(){
    const {fab,win} = createUI();
    const body = win.querySelector('#chat-body');
    const input = win.querySelector('#chat-input');
    const send = win.querySelector('#chat-send');
    const close = win.querySelector('#chatbot-close');
    const STORAGE_KEY = 'vishnu_chat_history';
    let history = loadHistory(STORAGE_KEY);
    // render history
    if(history && history.length){
      body.innerHTML = '';
      for(const h of history){ addMessage(body, h.text, h.who); }
    }
    fab.addEventListener('click', ()=>{ win.style.display = win.style.display === 'none' ? 'flex' : 'none'; if(win.style.display !== 'none'){ input.focus(); if(!win._greeted && (!history || history.length===0)){ const g = 'Hello! I am Vishnu Bot. How can I help you today?'; addMessage(body, g, 'bot'); history.push({who:'bot', text:g}); saveHistory(STORAGE_KEY, history); win._greeted = true; } } });
    close.addEventListener('click', ()=>{ win.style.display='none'; });
    send.addEventListener('click', sendMessage);
    input.addEventListener('keydown', (e)=>{ if(e.key==='Enter') sendMessage(); });

    async function sendMessage(){
      const raw = input.value;
      const text = normalize(raw);
      if(!text) return; input.value='';
      addMessage(body, raw.trim(), 'user'); history.push({who:'user', text:raw.trim()}); saveHistory(STORAGE_KEY, history);
      const loader = addLoading(body);
      // disable input while waiting
      send.disabled = true; input.disabled = true;
      try {
        const res = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ message: text }) });
        if(!res.ok) throw new Error('API error');
        const j = await res.json();
        loader.remove();
        // If the backend returned a `reply` field (even an empty string), display it first.
        // Only fall back to local replies when `reply` is undefined or null.
        if (j && typeof j.reply !== 'undefined' && j.reply !== null) {
          addMessage(body, j.reply, 'bot');
          history.push({who:'bot', text:j.reply});
        } else {
          const fb = fallbackReply(text);
          addMessage(body, fb, 'bot');
          history.push({who:'bot', text:fb});
        }
        saveHistory(STORAGE_KEY, history);
      } catch(err) {
        loader.remove();
        const fb = fallbackReply(text);
        addMessage(body, fb, 'bot'); history.push({who:'bot', text:fb}); saveHistory(STORAGE_KEY, history);
      } finally {
        send.disabled = false; input.disabled = false; input.focus();
      }
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
