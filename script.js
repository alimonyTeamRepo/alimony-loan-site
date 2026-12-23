const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const amount = document.getElementById('amount');
const rate = document.getElementById('rate');
const tenure = document.getElementById('tenure');
const fmt = n => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0}).format(Math.round(n));
function calculate() {
  const principal = Math.max(0, Number(amount.value) || 0);
  const annualRate = Math.max(0, Number(rate.value) || 0);
  const months = Math.max(1, Number(tenure.value) || 1);
  const monthlyRate = annualRate / 1200;
  const emi = monthlyRate === 0 ? principal / months : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  document.getElementById('amountValue').textContent = fmt(principal);
  document.getElementById('emi').textContent = fmt(emi);
  document.getElementById('interest').textContent = fmt(total - principal);
  document.getElementById('total').textContent = fmt(total);
}
[amount, rate, tenure].forEach(el => el.addEventListener('input', calculate));
calculate();
document.getElementById('year').textContent = new Date().getFullYear();

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxMweaNTslmW8Jb0LAwA44vB5k31-ooyPAA15nsgollFLfgMYImdCg8DuQYOHMucp3y/exec';
const leadForm = document.getElementById('leadForm');
const statusBox = document.getElementById('status');
const status = document.getElementById('formStatus');
  
leadForm.addEventListener('submit', async function (e) {
  e.preventDefault();
  if (!leadForm.reportValidity()) return;
  if (document.getElementById('website').value) return; // basic spam honeypot
  if (SCRIPT_URL.includes('PASTE_YOUR')) {
    status.textContent = 'Thanks. The form is currently a front-end demo and is not yet connected to a secure submission endpoint.';
	status.classList.add('form-status-visible');
    return;
  }
  const submitButton = leadForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';
  status.textContent = 'Submitting your enquiry…';
  status.classList.add('form-status-visible');
  const payload = {
    name: leadForm.elements.name.value.trim(),
    phone: leadForm.elements.phone.value.trim(),
    email: leadForm.elements.email.value.trim(),
    enquiry_type: leadForm.elements.enquiry_type.value,
    funding_need: leadForm.elements.funding_need.value,
    message: leadForm.elements.message.value.trim(),
    consent: leadForm.elements.consent.checked ? 'Yes' : 'No',
    page: window.location.href,
    submitted_at: new Date().toISOString()
  };
  try {
    // Apps Script accepts this simple POST; no-cors means the browser cannot read its response.
    await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(payload) });
	status.textContent = 'Your enquiry has been sent. Our team will contact you if your details require follow-up.';
	status.classList.add('form-status-visible');
    leadForm.reset();
  } catch (err) {
	  status.textContent = 'We could not submit your enquiry. Please try again or contact us directly.';
	  status.classList.add('form-status-visible');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Submit enquiry';
  }
});
