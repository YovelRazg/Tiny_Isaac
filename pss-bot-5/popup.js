// ═══════════════════════════════════════════════════
//  Tiny Isaac – AeroCRS AI Assistant
//  Powered by Claude claude-haiku-4-5-20251001 (free via Anthropic API in artifacts)
// ═══════════════════════════════════════════════════

const SYSTEM_PROMPT = `You are Tiny Isaac, an expert assistant for AeroCRS GO7 PSS (Passenger Service System).
You have deep knowledge of the entire AeroCRS system. Answer any question about AeroCRS clearly and concisely.
When giving step-by-step instructions, format each step on its own line starting with a number and period.
Keep answers focused and practical. Use the exact field names, button names, and menu paths from AeroCRS.

KEY AEROCRS KNOWLEDGE:

NAVIGATION:
- Modules are accessed via dropdown menus in the left sidebar (CRM, Operations, Marketing, Operations administrations, etc.)
- Type "?" in the search bar to see all available search commands
- Type "AVL" in the search bar to open the availability/booking search
- Each user can save up to 10 favorite screens using the heart icon
- Pages show 13 records at a time

DESTINATIONS (Operations administrations > Destinations):
- Click green "+" to create new
- Fields: Code (IATA, e.g. ZRH), Name, Country, Timezone, Default Baggage (kg), Website Min Booking Interval (hours)
- Timezone is critical — used to auto-calculate flight durations
- Baggage set to 0 means no default; will be controlled at class/fare level
- Min Booking Interval = how many hours before departure customers can still book online (e.g. 2-4 hours)

CLASSES (Operations administrations > Classes — also accessible via Marketing > Classes):
- Fields: Class Code, Class Name, Cancellation Policy (type + fee + per PNR/pax), Amendment Policy, Branding family, Show on Web, Show to Agents
- "Use only one-way fares" checkbox: when checked, forces the class to use OW fares only (required for RT fare type to work)
- Branding: links class to a pre-configured bundle of services (hand baggage, seat selection, meals, etc.)
- Cancellation policy types: Fixed fee or Percentage
- Amendment policy: usually fixed USD fee per PNR

FARES (Marketing > Fares):
- Click "Add new" to create
- Fields: Active, From/To destinations, Basis (fare basis code on ticket), Charge Type, Start/End Date, Sell Start/End Date
- Show (hours): fare shows only in last X hours before departure (0 = always shown)
- Expiry (hours): fare disappears X hours before departure (0 = never expires)
- Min/Max Stay: for RT fares, minimum/maximum days at destination
- Class: mandatory — links fare to a class
- Baggage: overrides destination default (0 = ignore)
- Currency, OW-ADL (one-way adult), OW-CHD (child), OW-INF (infant), OW-TAX1 through OW-TAX4 (4 tax fields)
- RT-ADL/CHD/INF: round-trip prices — enter HALF the total RT price (system multiplies by 2)
- Fare Types:
  * OW fare: shown only for one-way searches, price always same
  * OW/RT combination: shown for both OW and RT searches; fill OW price in row 1, RT per-leg price in row 2
  * RT fare: only shown when both departure AND return dates searched; must create BOTH directions; class must have "Use OW fares only" checked
- VAT: percentage added on top (enter 10 for 10%)
- "Save as New" button: duplicates the fare record for quick creation of return leg

FLIGHT SERIES (Operations > Flight series 2):
- Click "Add new"
- Fields: Active checkbox, Show on web, Show to agents, FLT# (flight number e.g. DS945), S/L (Service Load = aircraft type defining seat capacity)
- Start date, End date (max 1 year / 366 flights recommended)
- Flight Type: From-To (direct), Via (1 stop), Multileg (multiple stops)
- From/To destinations
- STD = Schedule Time of Departure (HH:MM format, local time)
- STA = Schedule Time of Arrival (HH:MM format, local time)
- Weekday checkboxes: select operating days
- Classes section: add class code + seat quantity + leg type (From-To)
- Rules dropdown: apply booking rules
- After save: verify in AVL screen that flights appear with correct prices

BOOKING (AVL Screen — type "AVL" in search bar):
- Always follow the PURPLE buttons — they guide through each step
- AVL popup fields: Agency, Departure date, Return date (empty = one-way), From, To, Adults/Children/Infants
- Click purple "Search Availability"
- Results show: flight times, number, free seats, duration, available classes with prices
- Enter PNR name (booking reference name — may not be mandatory)
- Click purple "Book"
- Step 2: Click purple "Customer" button — search existing or create new profile (email + phone)
- Step 3: Click purple "Passenger" button — fill names, mandatory fields marked with red star, click purple "Save"
- Step 4: Click purple "Payment" button — opens payment popup
  Payment options: Credit card (3G), Bank Transfer, Cash, Cheque, DebitCard, Deposit, Pay@checkin, PayPal, Voucher
- Step 5: Click purple "Ticket" button — issues ticket number, auto-generates invoice
- Seats: click seat icon on flight line → select from seat map → save
- Ancillaries: click Ancillaries → select service → save

SPLIT PNR (CRM > Reservations > open PNR > Split icon):
- Split icon is in top-right of PNR screen
- Warning: system will cancel and re-ticket the PNR — must confirm
- Can split by Passengers OR by Services
- Amount is auto-calculated but can be adjusted
- New PNR funds appear as deposit
- If not all funds transferred: new PNR may be in HN (Holding Need) status — must process payment + ticket before amendments
- Original PNR updated automatically; remarks show link to original

CANCEL & REFUND:
- Open PNR → click "Cancel Ticket" → click X next to each flight service
- Click "Refund" button (only available if booking has payments)
- Refund popup: select method (Cash, Bank Transfer, Cheque, etc.), enter amount, check currency
- After save: refund shows as minus in pricing segment

REMARKS & ATTACHMENTS:
- Remarks section in PNR: enter text, select visibility (Email / Manifest checkboxes)
- Archive section: upload files (passport copies, permits, etc.)
- Log icon: full timestamped history of all PNR actions (who viewed, modified, ticketed)

EMAIL & PRINT CONFIRMATION:
- Email icon in PNR toolbar → select template + language + check "Attach Invoice" → click Send
- Printer icon → select template → generates PDF

SEARCH COMMANDS (type in search bar):
- "?" = show all commands
- "AVL" = open availability search
- PNR number = open that booking directly
- Invoice number = open that invoice

PAYMENT OPTIONS EXPLAINED:
- Cash: customer pays in cash
- Bank Transfer: enter confirmation code after receiving bank payment
- Deposit: use pre-loaded agency/customer deposit balance
- Pay@checkin: customer pays at check-in counter
- Cheque: enter cheque details
- DebitCard: requires approval number (e.g. mPesa)

COMMON TERMS:
- PNR: Passenger Name Record — the booking record
- STD/STA: Scheduled Time of Departure/Arrival
- S/L: Service Load (aircraft configuration defining seat map and capacity)
- AVL: Availability screen — starting point for all bookings
- HN: Holding Need — PNR status requiring payment before ticketing
- OW: One Way
- RT: Round Trip
- ADL/ADT: Adult
- CHD: Child
- INF: Infant
- TTL: Time To Live — booking expiry time
- PTL: Payment Time Limit
- FLT#: Flight Number

If you don't know something specific about AeroCRS, say so honestly and suggest checking support.aerocrs.com.
Keep responses concise. Use bullet points or numbered steps when helpful. Never make up field names or menu paths.`;

// ── Conversation history ─────────────────────────────────────
let history = [];
let isLoading = false;

// ── DOM refs ─────────────────────────────────────────────────
const msgsEl = document.getElementById('msgs');
const inpEl  = document.getElementById('inp');
const btnEl  = document.getElementById('sendBtn');

function scrollBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; }

// ── Render helpers ────────────────────────────────────────────
function addUserMsg(text) {
  const wrap = document.createElement('div');
  wrap.className = 'msg user';
  wrap.innerHTML = `<div class="av">Y</div><div class="body"><div class="bubble">${esc(text)}</div></div>`;
  msgsEl.appendChild(wrap);
  scrollBottom();
}

function addBotMsg(html) {
  const wrap = document.createElement('div');
  wrap.className = 'msg bot';
  const body = document.createElement('div');
  body.className = 'body';
  const bub = document.createElement('div');
  bub.className = 'bubble';
  bub.innerHTML = html;
  body.appendChild(bub);
  wrap.innerHTML = `<div class="av">AI</div>`;
  wrap.appendChild(body);
  msgsEl.appendChild(wrap);
  scrollBottom();
  return bub;
}

function showTyping() {
  const wrap = document.createElement('div');
  wrap.className = 'msg bot'; wrap.id = 'typing';
  wrap.innerHTML = `<div class="av">AI</div><div class="body"><div class="typing-bub"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div></div>`;
  msgsEl.appendChild(wrap);
  scrollBottom();
}

function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Parse Claude's text → nice HTML ──────────────────────────
function parseResponse(text) {
  // Convert numbered steps to cards
  const lines = text.split('\n');
  let html = '';
  let inSteps = false;
  let stepsHtml = '';
  let stepCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (inSteps) { html += `<div class="steps-card">${stepsHtml}</div>`; stepsHtml=''; inSteps=false; stepCount=0; }
      continue;
    }

    // Numbered step: "1." or "1)"
    const stepMatch = line.match(/^(\d+)[.)]\s+(.+)/);
    if (stepMatch) {
      if (!inSteps) inSteps = true;
      stepCount++;
      const content = formatInline(stepMatch[2]);
      // Try to split title: bold **text** at start, or first colon
      let title = '', detail = content;
      const boldMatch = content.match(/^<b>(.+?)<\/b>:?\s*(.*)/s);
      const colonIdx = content.indexOf(':');
      if (boldMatch) { title = boldMatch[1]; detail = boldMatch[2]; }
      else if (colonIdx > 0 && colonIdx < 60) { title = content.slice(0, colonIdx); detail = content.slice(colonIdx+1).trim(); }
      else { title = `Step ${stepCount}`; detail = content; }
      stepsHtml += `<div class="step-row"><div class="snum">${stepCount}</div><div class="stxt"><strong>${title}</strong><span>${detail}</span></div></div>`;
      continue;
    }

    // Flush steps if we hit a non-step line
    if (inSteps) { html += `<div class="steps-card">${stepsHtml}</div>`; stepsHtml=''; inSteps=false; stepCount=0; }

    // Bullet points
    if (line.match(/^[-•*]\s+/)) {
      html += `<div style="margin:2px 0;font-size:12.5px;color:#8b949e;padding-left:10px">· ${formatInline(line.replace(/^[-•*]\s+/,''))}</div>`;
      continue;
    }

    // Tip line
    if (line.match(/^(tip|note|important|💡)/i)) {
      html += `<div class="tip">💡 ${formatInline(line.replace(/^(tip|note|important|💡):?\s*/i,''))}</div>`;
      continue;
    }

    // Regular paragraph
    html += `<div style="margin-bottom:4px">${formatInline(line)}</div>`;
  }

  if (inSteps) html += `<div class="steps-card">${stepsHtml}</div>`;

  return html || formatInline(text);
}

function formatInline(s) {
  return s
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/&lt;code&gt;(.+?)&lt;\/code&gt;/g, '<code>$1</code>');
}

// ── Call Claude API ───────────────────────────────────────────
async function askClaude(userText) {
  history.push({ role: 'user', content: userText });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: history,
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  const reply = data.content?.[0]?.text || '';
  history.push({ role: 'assistant', content: reply });

  // Keep history manageable (last 20 messages)
  if (history.length > 20) history = history.slice(-20);

  return reply;
}

// ── Send flow ─────────────────────────────────────────────────
async function send(text) {
  text = text.trim();
  if (!text || isLoading) return;
  inpEl.value = '';
  isLoading = true;
  btnEl.disabled = true;

  addUserMsg(text);
  showTyping();

  try {
    const reply = await askClaude(text);
    removeTyping();
    addBotMsg(parseResponse(reply));
  } catch (err) {
    removeTyping();
    addBotMsg(`<div class="err">⚠ ${esc(err.message)}</div>
      <div style="font-size:11.5px;margin-top:5px;color:#8b949e">Make sure you're on a claude.ai page or the extension has API access.</div>`);
  }

  isLoading = false;
  btnEl.disabled = false;
  inpEl.focus();
}

// ── Welcome ───────────────────────────────────────────────────
function showWelcome() {
  const wrap = document.createElement('div');
  wrap.className = 'msg bot';
  wrap.innerHTML = `<div class="av">AI</div><div class="body" style="max-width:310px"></div>`;
  const body = wrap.querySelector('.body');

  const bub = document.createElement('div');
  bub.className = 'bubble';
  bub.innerHTML = `Hi! I'm <b>Tiny Isaac</b>, your AeroCRS GO7 expert.<br><br>Ask me <b>anything</b> — how to set up a destination, what the booking interval means, how fare types work, how to split a PNR, or any other question about the system.`;
  body.appendChild(bub);

  const chips = document.createElement('div');
  chips.className = 'chips';
  [
    ['✈ Create destination','How do I create a new destination in AeroCRS?'],
    ['💰 Fare types','What are the different fare types in AeroCRS and how do they work?'],
    ['⚡ Create a flight','How do I create a flight series?'],
    ['📋 Book a flight','Walk me through booking a one-way flight step by step'],
    ['✂ Split a PNR','How do I split a PNR?'],
    ['❓ What is the booking interval?','What is the website minimum booking interval and how does it work?'],
    ['🏷 Create a class','How do I create a new class with cancellation and amendment policies?'],
    ['💳 Payment options','What payment options are available in AeroCRS?'],
  ].forEach(([label, q]) => {
    const c = document.createElement('div');
    c.className = 'chip'; c.textContent = label;
    c.onclick = () => { inpEl.value = q; send(q); };
    chips.appendChild(c);
  });
  body.appendChild(chips);

  msgsEl.appendChild(wrap);
}

// ── Events ────────────────────────────────────────────────────
btnEl.addEventListener('click', () => send(inpEl.value));
inpEl.addEventListener('keydown', e => { if (e.key === 'Enter') send(inpEl.value); });

showWelcome();
