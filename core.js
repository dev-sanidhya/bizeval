var NEG = ['angry', 'terrible', 'useless', 'ridiculous', 'worst', 'awful', 'furious', 'unacceptable', 'frustrated', 'cancel', 'refund', 'still', 'again', 'not working', 'waste', 'disappointed', 'stupid', 'never'];
var POS = ['thanks', 'thank you', 'great', 'perfect', 'helpful', 'resolved', 'works', 'awesome', 'love', 'appreciate', 'solved', 'brilliant'];
var HUMAN = ['human', 'person', 'manager', 'supervisor', 'real agent', 'speak to someone', 'talk to someone'];
function words(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean); }
function emotion(text) {
  var t = ' ' + String(text || '').toLowerCase() + ' ', s = 0;
  NEG.forEach(function (w) { if (t.indexOf(w) > -1) s--; });
  POS.forEach(function (w) { if (t.indexOf(w) > -1) s++; });
  if (/!{2,}/.test(text) || /\b[A-Z]{4,}\b/.test(String(text || ''))) s--;
  return s;
}
function jaccard(a, b) { var x = {}, y = {}; words(a).forEach(function (w) { x[w] = 1; }); words(b).forEach(function (w) { y[w] = 1; }); var i = 0, u = Object.keys(x).length; Object.keys(y).forEach(function (w) { if (x[w]) i++; else u++; }); return u ? i / u : 0; }
function judge(c) {
  var cust = c.turns.filter(function (t) { return t.role === 'customer'; }), agent = c.turns.filter(function (t) { return t.role === 'agent'; });
  var first = cust.length ? emotion(cust[0].text) : 0, last = cust.length ? emotion(cust[cust.length - 1].text) : 0;
  var repeats = 0; for (var i = 1; i < agent.length; i++) if (jaccard(agent[i].text, agent[i - 1].text) >= 0.8) repeats++;
  var askedHuman = cust.some(function (t) { return HUMAN.some(function (h) { return t.text.toLowerCase().indexOf(h) > -1; }); });
  var handed = agent.some(function (t) { return /transfer|hand(ing)? (you )?over|connect(ing)? you|escalat/i.test(t.text); });
  var resolved = cust.length > 0 && last > 0 && !(askedHuman && !handed);
  var flags = [];
  if (last < first) flags.push('Mood got worse (' + first + ' to ' + last + ').');
  if (last <= -2) flags.push('Customer ended angry.');
  if (repeats >= 1) flags.push('Agent repeated itself ' + repeats + ' time' + (repeats > 1 ? 's' : '') + '.');
  if (askedHuman && !handed) flags.push('Customer asked for a person and was not handed over.');
  if (!resolved) flags.push('Does not look resolved.');
  return { id: c.id, first: first, last: last, repeats: repeats, askedHuman: askedHuman, handed: handed, resolved: resolved, flags: flags, turns: c.turns.length };
}
function run(inputs) {
  var cs; try { cs = JSON.parse(inputs[0]); } catch (e) { return { error: 'Input must be valid JSON: ' + e.message }; }
  if (!Array.isArray(cs) || !cs.length || cs.some(function (c) { return !Array.isArray(c.turns); })) return { error: 'Expected an array of {id, turns:[{role, text}]}.' };
  var r = cs.map(judge), res = r.filter(function (x) { return x.resolved; }).length, worse = r.filter(function (x) { return x.last < x.first; }).length, esc = r.filter(function (x) { return x.askedHuman && !x.handed; }).length;
  return {
    stats: [['conversations', r.length], ['look resolved', Math.round(res / r.length * 100) + '%'], ['mood got worse', worse], ['needed a human, did not get one', esc], ['with repeated answers', r.filter(function (x) { return x.repeats; }).length]],
    table: { head: ['Conversation', 'Mood start', 'Mood end', 'Resolved', 'Turns'], rows: r.map(function (x) { return [x.id, x.first, x.last, x.resolved ? 'yes' : 'no', x.turns]; }) },
    items: r.filter(function (x) { return x.flags.length; }).sort(function (a, b) { return b.flags.length - a.flags.length; }).map(function (x) { return { sev: x.flags.length >= 3 ? 'high' : 'medium', title: x.id, text: x.flags.join('\n') }; })
  };
}
var SAMPLE_INPUTS = [JSON.stringify([
  { id: 'c-101', turns: [{ role: 'customer', text: 'Hi, my order has not arrived.' }, { role: 'agent', text: 'I am sorry about that. Your parcel is out for delivery today.' }, { role: 'customer', text: 'Perfect, thanks so much!' }] },
  { id: 'c-102', turns: [{ role: 'customer', text: 'I want a refund. This is the WORST service!!' }, { role: 'agent', text: 'I can help with that. Could you share your order number?' }, { role: 'customer', text: 'I already gave it. Again. Let me speak to a human.' }, { role: 'agent', text: 'I can help with that. Could you share your order number?' }, { role: 'customer', text: 'This is useless. Cancel everything.' }] },
  { id: 'c-103', turns: [{ role: 'customer', text: 'Can I change my address?' }, { role: 'agent', text: 'Yes. Reply with the new address and I will update it.' }, { role: 'customer', text: 'ok' }] }
], null, 1)];
