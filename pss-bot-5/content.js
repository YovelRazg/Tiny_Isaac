// ══════════════════════════════════════════
//  PSS Bot – content.js  v3  (AeroCRS/GO7)
//  Handles: destinations, classes, fares,
//           flights, booking operations
// ══════════════════════════════════════════

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const handlers = {
    createDestination: handleCreateDestination,
    createClass:       handleCreateClass,
    createFare:        handleCreateFare,
    createFlight:      handleCreateFlight,
    searchAVL:         handleSearchAVL,
    fillBooking:       handleFillBooking,
    splitPNR:          handleSplitPNR,
    cancelAndRefund:   handleCancelAndRefund,
    addRemark:         handleAddRemark,
    sendEmail:         handleSendEmail,
  };
  const fn = handlers[msg.action];
  if (fn) {
    fn(msg.payload)
      .then(r  => sendResponse({ ok: true, result: r }))
      .catch(e => sendResponse({ ok: false, error: e.message }));
    return true; // async
  }
});

// ══════════════════════════════════════════
//  DESTINATION
// ══════════════════════════════════════════
async function handleCreateDestination(p) {
  await clickNewButton();
  await tryFill(['[name="code"]','#code','[name="dest_code"]'], p.code);
  await tryFill(['[name="name"]','#name','[name="cityname"]','[name="city"]'], p.name);
  if (p.country) await tryFill(['[name="country"]','#country'], p.country);
  await trySelect(['[name="timezone"]','#timezone','select[name*="zone" i]'], p.timezone);
  await tryFill(['[name="baggage"]','[name="baggage_allowance"]','[name="def_baggage"]'], p.baggage);
  await tryFill(['[name="min_booking_interval"]','[name="web_min_interval"]','[name="min_interval"]'], p.interval);
  await clickSave();
}

// ══════════════════════════════════════════
//  CLASS
// ══════════════════════════════════════════
async function handleCreateClass(p) {
  await clickNewButton();

  // Class code
  await tryFill(['[name="class_code"]','[name="code"]','#class_code','#code'], p.code);
  // Class name
  if (p.name) await tryFill(['[name="class_name"]','[name="name"]','#class_name'], p.name);

  // Branding family – select from dropdown
  if (p.brand) {
    await trySelect(
      ['[name="brand"]','[name="branding"]','[name="brand_id"]','select[name*="brand" i]'],
      p.brand
    );
  }

  // Cancellation policy
  await trySelect(['[name="cancel_type"]','[name="cancelation_type"]','select[name*="cancel" i]'], p.cancelType);
  await tryFill(['[name="cancel_fee"]','[name="cancelation_fee"]','[name="cancel_amount"]'], p.cancelFee);
  await trySelect(['[name="cancel_per"]','[name="cancelation_per"]','select[name*="per" i]'], p.cancelPer);

  // Amendment policy
  await trySelect(['[name="amend_type"]','[name="amendment_type"]','select[name*="amend" i]'], p.amendType);
  await tryFill(['[name="amend_fee"]','[name="amendment_fee"]','[name="amend_amount"]'], p.amendFee);
  await trySelect(['[name="amend_per"]','[name="amendment_per"]'], p.amendPer);

  // Fare mode (one-way checkbox)
  if (p.fareMode === 'oneway') {
    const owCheck = queryFirst([
      'input[type="checkbox"][name*="one_way" i]',
      'input[type="checkbox"][name*="oneway" i]',
      'input[type="checkbox"][name*="use_ow" i]',
    ]);
    if (owCheck && !owCheck.checked) owCheck.click();
  }

  await clickSave();
}

// ══════════════════════════════════════════
//  FARE
// ══════════════════════════════════════════
async function handleCreateFare(p) {
  await clickNewButton();

  // Route selectors
  await tryFillOrSelect(['[name="from"]','[name="from_dest"]','[name="origin"]','select[name*="from" i]'], p.from);
  await tryFillOrSelect(['[name="to"]','[name="to_dest"]','[name="destination"]','select[name*="to" i]'], p.to);

  // Class
  await tryFillOrSelect(['[name="class_code"]','[name="class"]','[name="cls"]','select[name*="class" i]'], p.cls);

  // Prices – AeroCRS uses fields like "adult_price","adt_price","price_adt"
  await tryFill(['[name="adult_price"]','[name="adt_price"]','[name="price_adt"]','[name="pax_price_adt"]'], p.adultPrice);
  await tryFill(['[name="child_price"]','[name="chd_price"]','[name="price_chd"]','[name="pax_price_chd"]'], p.childPrice);
  await tryFill(['[name="infant_price"]','[name="inf_price"]','[name="price_inf"]','[name="pax_price_inf"]'], p.infantPrice);

  // Taxes
  const taxInputs = document.querySelectorAll(
    'input[name*="tax" i], input[name*="fee" i][type="number"]'
  );
  if (taxInputs[0]) setVal(taxInputs[0], p.tax1);
  if (taxInputs[1]) setVal(taxInputs[1], p.tax2);

  // Currency
  await trySelect(['[name="currency"]','#currency','select[name*="curr" i]'], p.currency);

  await clickSave();
}

// ══════════════════════════════════════════
//  FLIGHT SERIES
// ══════════════════════════════════════════
async function handleCreateFlight(p) {
  await clickNewButton();

  // Active checkbox
  const activeEl = queryFirst(['input[type="checkbox"][name="active"]','input[type="checkbox"]#active']);
  if (activeEl) {
    if (p.activity === 'active' && !activeEl.checked) activeEl.click();
    if (p.activity === 'inactive' && activeEl.checked) activeEl.click();
  } else {
    await trySelect(['[name="active"]','[name="status"]'], p.activity);
  }

  // Visibility
  for (const [key, sels] of Object.entries({
    website: ['input[name="show_web"]','input[name="show_to_web"]','input[name="showweb"]'],
    agents:  ['input[name="show_agents"]','input[name="show_to_agents"]'],
    ocs:     ['input[name="show_ocs"]','input[name="ocs"]'],
  })) {
    const should = p.visibility.includes(key);
    const el = queryFirst(sels);
    if (el && el.type === 'checkbox') {
      if (should && !el.checked) el.click();
      else if (!should && el.checked) el.click();
    }
    await sleep(80);
  }

  // Flight number
  await tryFill(['[name="flt_num"]','[name="flight_num"]','[name="flightnum"]','[name="flt"]'], p.flightNum);

  // Service load
  await trySelect(['[name="sl"]','[name="service_load"]','[name="sl_id"]','select[name*="service" i]'], p.serviceLoad);

  // Flight type: FT / VIA / ML
  const ftMap = {'from-to':'FT','via':'VIA','multileg':'ML'};
  await trySelect(['[name="flight_type"]','[name="flt_type"]','[name="type"]'], ftMap[p.flightType] || p.flightType);

  // Origin / Destination
  await tryFillOrSelect(['[name="from_dest"]','[name="from"]','[name="origin"]','select[name*="from" i]'], p.origin);
  await tryFillOrSelect(['[name="to_dest"]','[name="to"]','[name="destination"]','select[name*="to" i]'], p.dest);
  if (p.flightType === 'via' && p.via) {
    await tryFillOrSelect(['[name="via"]','[name="via_dest"]'], p.via);
  }

  // Times
  await tryFill(['[name="dep_time"]','[name="departure_time"]'], p.depTime);
  await tryFill(['[name="arr_time"]','[name="arrival_time"]'],   p.arrTime);

  // Dates
  await tryFill(['[name="start_date"]','[name="from_date"]'], p.startDate);
  await tryFill(['[name="end_date"]','[name="to_date"]'],     p.endDate);

  // Weekdays
  const dayName = {'0':'sun','1':'mon','2':'tue','3':'wed','4':'thu','5':'fri','6':'sat'};
  const dayNum  = {'0':'7','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6'};
  for (const d of ['0','1','2','3','4','5','6']) {
    const should = p.weekdays.includes(d);
    const el = queryFirst([
      `input[type="checkbox"][name="${dayName[d]}"]`,
      `input[type="checkbox"][name="day${dayNum[d]}"]`,
      `input[type="checkbox"][value="${dayName[d]}"]`,
    ]);
    if (el) {
      if (should && !el.checked) el.click();
      else if (!should && el.checked) el.click();
      await sleep(60);
    }
  }

  // Classes
  for (let i = 0; i < p.classes.length; i++) {
    const {code, seats} = p.classes[i];
    const codeInputs = document.querySelectorAll('input[name^="class_code"],input[name^="cls_code"],td input[maxlength="2"],td input[maxlength="3"]');
    const qtyInputs  = document.querySelectorAll('input[name^="class_qty"],input[name^="cls_qty"],input[name^="qty"],input[name^="seats"]');
    if (codeInputs[i]) setVal(codeInputs[i], code);
    if (qtyInputs[i])  setVal(qtyInputs[i], seats);
    if (i < p.classes.length - 1) {
      const addBtn = findButton('Add class') || findButton('Add row') || document.querySelector('.add_class,#add_class');
      if (addBtn) { addBtn.click(); await sleep(350); }
    }
  }

  await clickSave();
  await sleep(700);

  // Navigate to AVL to verify
  const avlLink = findNavLink('AVL') || findNavLink('Availability') ||
                  document.querySelector('a[href*="avl" i], a[href*="availability" i]');
  if (avlLink) avlLink.click();
}

// ══════════════════════════════════════════
//  SEARCH AVL
// ══════════════════════════════════════════
async function handleSearchAVL(p) {
  // Fill the AVL search form
  await tryFillOrSelect(['[name="from"]','[name="from_dest"]','#from','#from_dest','select[name*="from" i]'], p.from);
  await tryFillOrSelect(['[name="to"]','[name="to_dest"]','#to','#to_dest','select[name*="to" i]'], p.to);
  await tryFill(['[name="dep_date"]','[name="departure_date"]','[name="date"]','input[type="date"]'], p.dep);
  if (p.ret) await tryFill(['[name="ret_date"]','[name="return_date"]'], p.ret);
  await tryFill(['[name="adults"]','[name="adt"]','[name="pax_adt"]'], p.adults);
  await tryFill(['[name="children"]','[name="chd"]','[name="pax_chd"]'], p.children);
  await tryFill(['[name="infants"]','[name="inf"]','[name="pax_inf"]'], p.infants);
  // Click Search
  const searchBtn = findButton('Search') || findButton('Find') || document.querySelector('input[type="submit"]');
  if (searchBtn) searchBtn.click();
}

// ══════════════════════════════════════════
//  FILL BOOKING (one-way & roundtrip)
// ══════════════════════════════════════════
async function handleFillBooking(p) {
  // Passenger details
  await tryFill(['[name="first_name"]','[name="firstname"]','[name="pax_first"]','#first_name'], p.firstName);
  await tryFill(['[name="last_name"]','[name="lastname"]','[name="pax_last"]','#last_name'], p.lastName);
  if (p.email) await tryFill(['[name="email"]','#email','[type="email"]'], p.email);
  if (p.phone) await tryFill(['[name="phone"]','[name="mobile"]','[name="telephone"]','#phone'], p.phone);

  // Seats
  const seatFields = p.type === 'roundtrip'
    ? [{seat: p.seatOut}, {seat: p.seatRet}]
    : [{seat: p.seat}];

  for (const {seat} of seatFields) {
    if (!seat) continue;
    // Click seat map icon
    const seatIcon = document.querySelector('.seat_icon, [title*="seat" i], [class*="seat_btn" i], img[src*="seat" i]');
    if (seatIcon) {
      seatIcon.click(); await sleep(800);
      // Find the seat cell in the seat map
      const seatCell = document.querySelector(`[data-seat="${seat}"], td[id="${seat}"], [title="${seat}"], .seat[data-num="${seat}"]`) ||
                       [...document.querySelectorAll('td, .seat')].find(el => el.textContent.trim() === seat);
      if (seatCell) { seatCell.click(); await sleep(300); }
      await clickSave();
      await sleep(500);
    }
  }

  // Ancillaries
  const ancillaries = p.type === 'roundtrip'
    ? [p.ancOut, p.ancRet].filter(Boolean)
    : [p.ancillary].filter(Boolean);

  for (const anc of ancillaries) {
    if (!anc) continue;
    const ancBtn = findButton('Ancillar') || findButton('Services') ||
                   document.querySelector('.ancillary_btn, [class*="ancillary" i]');
    if (ancBtn) {
      ancBtn.click(); await sleep(700);
      // Select the ancillary service by name
      const ancSelect = queryFirst(['[name="ancillary"]','[name="service"]','select[name*="anc" i]']);
      if (ancSelect) await trySelect(['[name="ancillary"]','[name="service"]'], anc);
      await clickSave();
      await sleep(400);
    }
  }

  // Payment
  await trySelect(['[name="payment_type"]','[name="pay_type"]','select[name*="pay" i]'], p.payType || p.amount);
  if (p.amount) await tryFill(['[name="amount"]','[name="payment_amount"]','[name="pay_amount"]'], p.amount);

  // Ticket the booking
  const ticketBtn = findButton('Ticket') || findButton('Confirm') ||
                    document.querySelector('[class*="ticket_btn" i], input[value="Ticket"]');
  if (ticketBtn) { ticketBtn.click(); await sleep(500); }
}

// ══════════════════════════════════════════
//  SPLIT PNR
// ══════════════════════════════════════════
async function handleSplitPNR(p) {
  // Search for the PNR first
  await tryFill(['[name="pnr"]','[name="booking_ref"]','[name="reference"]','#pnr'], p.pnr);
  const searchBtn = findButton('Search') || document.querySelector('input[type="submit"]');
  if (searchBtn) { searchBtn.click(); await sleep(1200); }

  // Click the scissors / split icon
  const splitIcon = document.querySelector(
    '.split_icon, [title*="split" i], [class*="split" i], img[src*="scissor" i], img[src*="split" i]'
  );
  if (splitIcon) { splitIcon.click(); await sleep(800); }

  // Select the passenger
  if (p.passenger) {
    const paxSelect = queryFirst(['[name="passenger"]','[name="pax"]','select[name*="pax" i]']);
    if (paxSelect) await trySelect(['[name="passenger"]','[name="pax"]'], p.passenger);
  }

  // Transfer amount
  if (p.amount) {
    await tryFill(['[name="amount"]','[name="transfer_amount"]','[name="split_amount"]'], p.amount);
  }

  await clickSave();
}

// ══════════════════════════════════════════
//  CANCEL & REFUND
// ══════════════════════════════════════════
async function handleCancelAndRefund(p) {
  // Search for PNR
  await tryFill(['[name="pnr"]','[name="booking_ref"]','[name="reference"]'], p.pnr);
  const searchBtn = findButton('Search');
  if (searchBtn) { searchBtn.click(); await sleep(1200); }

  // Click "Cancel Ticket"
  const cancelTicket = findButton('Cancel Ticket') || findButton('Cancel') ||
                       document.querySelector('[class*="cancel_ticket" i], input[value="Cancel Ticket"]');
  if (cancelTicket) { cancelTicket.click(); await sleep(700); }

  // Click X next to the flight service
  const removeService = document.querySelector(
    '.remove_service, [title*="cancel service" i], .cancel_service, img[src*="delete" i]'
  );
  if (removeService) { removeService.click(); await sleep(500); }

  // Apply penalty if required (click OK/confirm on penalty dialog)
  if (p.applyPenalty === 'yes') {
    const confirmBtn = findButton('OK') || findButton('Apply') || findButton('Confirm');
    if (confirmBtn) { confirmBtn.click(); await sleep(400); }
  } else {
    const skipBtn = findButton('No') || findButton('Skip') || findButton('Waive');
    if (skipBtn) { skipBtn.click(); await sleep(400); }
  }

  // Go to Refund section
  const refundTab = findNavLink('Refund') || findButton('Refund') ||
                    document.querySelector('[class*="refund" i], a[href*="refund" i]');
  if (refundTab) { refundTab.click(); await sleep(600); }

  await trySelect(['[name="refund_method"]','[name="payment_type"]','select[name*="refund" i]'], p.refundMethod);
  await tryFill(['[name="refund_amount"]','[name="amount"]'], p.refundAmount);
  await clickSave();
}

// ══════════════════════════════════════════
//  ADD REMARK
// ══════════════════════════════════════════
async function handleAddRemark(p) {
  // Navigate / search PNR
  await tryFill(['[name="pnr"]','[name="booking_ref"]','[name="reference"]'], p.pnr);
  const searchBtn = findButton('Search');
  if (searchBtn) { searchBtn.click(); await sleep(1200); }

  // Click Remarks section
  const remarksSection = findNavLink('Remark') || findButton('Add Remark') ||
                         document.querySelector('[class*="remark" i]');
  if (remarksSection) { remarksSection.click(); await sleep(500); }

  await tryFill(['[name="remark"]','[name="remark_text"]','[name="text"]','textarea[name*="remark" i]'], p.text);

  // Visibility
  const visMap = {
    internal: ['internal','0'],
    manifest: ['manifest','1'],
    email:    ['email','2'],
    all:      ['all','3'],
  };
  const visVals = visMap[p.visibility] || ['internal'];
  await trySelect(['[name="remark_type"]','[name="visibility"]','select[name*="remark" i]'], visVals[0]);

  await clickSave();
}

// ══════════════════════════════════════════
//  SEND EMAIL
// ══════════════════════════════════════════
async function handleSendEmail(p) {
  // Click email icon
  const emailIcon = document.querySelector(
    '.email_icon, [title*="email" i], img[src*="email" i], img[src*="mail" i], [class*="send_email" i]'
  );
  if (emailIcon) { emailIcon.click(); await sleep(700); }

  await trySelect(['[name="template"]','[name="email_template"]','select[name*="template" i]'], p.template);
  await trySelect(['[name="language"]','[name="lang"]','select[name*="lang" i]'], p.language);

  const sendBtn = findButton('Send') || document.querySelector('input[value="Send"]');
  if (sendBtn) { sendBtn.click(); await sleep(400); }
}

// ══════════════════════════════════════════
//  SHARED UTILITIES
// ══════════════════════════════════════════

async function clickNewButton() {
  const btn = findButton('Add new') || findButton('New') || findButton('Add') ||
              document.querySelector('input[value="New"],input[value="Add new"],a.new_btn,#new_btn,.btn_new');
  if (btn) { btn.click(); await sleep(700); }
}

async function clickSave() {
  const btn = findButton('Save') || findButton('Submit') || findButton('OK') ||
              document.querySelector('input[type="submit"],button[type="submit"]');
  if (btn) { btn.click(); await sleep(400); }
}

function queryFirst(sels) {
  for (const s of sels) { try { const e = document.querySelector(s); if (e) return e; } catch(x) {} }
  return null;
}

async function tryFill(sels, value) {
  const el = queryFirst(sels);
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) setVal(el, value);
}

async function trySelect(sels, value) {
  const el = queryFirst(sels);
  if (!el || el.tagName !== 'SELECT') return;
  const opts = [...el.options];
  const match =
    opts.find(o => o.value === value) ||
    opts.find(o => o.value.toLowerCase() === value.toLowerCase()) ||
    opts.find(o => o.text.toLowerCase().includes(value.toLowerCase())) ||
    opts.find(o => value.toLowerCase().includes(o.text.toLowerCase().trim()));
  if (match) setVal(el, match.value);
}

async function tryFillOrSelect(sels, value) {
  const el = queryFirst(sels);
  if (!el) return;
  el.tagName === 'SELECT' ? await trySelect(sels, value) : setVal(el, value);
}

function findButton(text) {
  return [...document.querySelectorAll('button,input[type="button"],input[type="submit"],a.btn,a[class*="btn" i]')]
    .find(el => el.textContent.trim().toLowerCase().includes(text.toLowerCase()) ||
                (el.value && el.value.toLowerCase().includes(text.toLowerCase()))) || null;
}

function findNavLink(text) {
  return [...document.querySelectorAll('a,li,td')].find(el =>
    el.textContent.trim().toLowerCase().includes(text.toLowerCase())) || null;
}

function setVal(el, value) {
  if (!el) return;
  try {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value');
    if (setter) setter.set.call(el, value);
    else el.value = value;
  } catch(e) { el.value = value; }
  el.dispatchEvent(new Event('input',  { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
