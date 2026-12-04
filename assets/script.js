/* Glad Tidings Arctic Missions — Microsite shared script
   Vanilla JS, no dependencies. Two jobs:
   1. Mobile nav toggle + audience-aware welcome strip (every page).
   2. Impact calculator logic (only runs where the calculator markup exists).
*/

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
  }

  /* ---------- Audience-aware welcome strip ----------
     Pass ?ref=warm on links shared through the YouTube partner's list,
     and ?ref=return on retargeting ads to past donors. No param (or an
     unrecognized one) shows nothing extra — the default page copy is
     already written for a cold, first-time visitor. */
  var params = new URLSearchParams(window.location.search);
  var ref = params.get('ref');
  var strip = document.querySelector('.audience-strip');
  if (strip) {
    var messages = {
      warm: 'Glad you\'re here. A trusted friend wanted you to see this ministry.',
      return: 'Welcome back. Thank you for standing with this mission before.'
    };
    if (ref && messages[ref]) {
      strip.querySelector('p').innerHTML = '<strong>' + messages[ref] + '</strong>';
      strip.classList.add('visible');
    }
  }

  /* ================= Impact calculator ================= */
  var calc = document.querySelector('.calc-panel');
  if (!calc) return;

  var slider = calc.querySelector('#calc-slider');
  var customInput = calc.querySelector('#calc-custom-input');
  var amountDisplay = calc.querySelector('#calc-amount');
  var freqLabel = calc.querySelector('#calc-freq-label');
  var freqButtons = calc.querySelectorAll('.calc-freq button');
  var presetButtons = calc.querySelectorAll('.calc-preset');
  var resultsEl = calc.querySelector('#calc-results');

  var state = { amount: 75, monthly: true };

  /* Illustrative equivalencies, scaled from figures already used elsewhere
     in this project (see campaigns/bible-school-renovation/landing-page.html
     and website/wayback-source/projects.md). Marked illustrative on the page
     itself — these are placeholders pending confirmed program costs from Tane. */
  var UNITS = [
    { noun: 'month', plural: 'months', descriptor: 'of Bible School study materials', cost: 50, icon: 'BS' },
    { noun: 'week', plural: 'weeks', descriptor: 'of gospel outreach in a village', cost: 120, icon: 'GO' },
    { noun: 'semester', plural: 'semesters', descriptor: 'for one Inuit student', cost: 250, icon: 'ST' },
    { label: 'a village-wide youth rally ($15,000 total)', cost: 15000, icon: 'YR', percent: true }
  ];

  function formatMoney(n) {
    return '$' + Math.round(n).toLocaleString('en-CA');
  }

  function render() {
    var monthlyEquivalent = state.monthly ? state.amount * 12 : state.amount;
    amountDisplay.textContent = formatMoney(state.amount);
    freqLabel.textContent = state.monthly ? 'per month' : 'one-time gift';

    resultsEl.innerHTML = '';
    UNITS.forEach(function (unit) {
      var card = document.createElement('div');
      card.className = 'calc-result-card';

      var value, desc;
      var subject = state.monthly ? 'Over a year, your gift' : 'Your gift';
      if (unit.percent) {
        var pct = Math.min(100, (monthlyEquivalent / unit.cost) * 100);
        value = pct < 1 ? '<1%' : Math.round(pct) + '%';
        desc = subject + ' covers ' + value + ' of ' + unit.label + '.';
      } else {
        var count = monthlyEquivalent / unit.cost;
        if (count >= 1) {
          var rounded = Math.round(count * 10) / 10;
          var noun = rounded === 1 ? unit.noun : unit.plural;
          value = rounded + '×';
          desc = subject + ' provides about ' + rounded + ' ' + noun + ' ' + unit.descriptor + '.';
        } else {
          var pctOfOne = Math.round(count * 100) + '%';
          value = pctOfOne;
          desc = subject + ' provides about ' + pctOfOne + ' of a ' + unit.noun + ' ' + unit.descriptor + '.';
        }
      }

      card.innerHTML =
        '<div class="icon">' + unit.icon + '</div>' +
        '<div><div class="value">' + value + '</div><div class="desc">' + desc + '</div></div>';
      resultsEl.appendChild(card);
    });

    slider.value = state.amount;
    customInput.value = state.amount;
    presetButtons.forEach(function (btn) {
      btn.classList.toggle('selected', Number(btn.dataset.amount) === state.amount);
    });
  }

  slider.addEventListener('input', function () {
    state.amount = Number(slider.value);
    render();
  });

  customInput.addEventListener('input', function () {
    var val = Number(customInput.value);
    if (!isNaN(val) && val >= 0) {
      state.amount = val;
      if (val <= Number(slider.max)) slider.value = val;
      render();
    }
  });

  presetButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.amount = Number(btn.dataset.amount);
      render();
    });
  });

  freqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      freqButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      state.monthly = btn.dataset.freq === 'monthly';
      render();
    });
  });

  render();
});
