(() => {
  const form = document.querySelector('[data-contact-form-php]');
  const configNode = document.querySelector('[data-plan-config]');
  if (configNode) {
    try {
      const plans = JSON.parse(atob(configNode.dataset.planConfig));
      const result = document.querySelector('.quiz-result');
      if (result) new MutationObserver(() => {
        if (result.hidden) return;
        const name = result.querySelector('[data-result-name]')?.textContent.split(' is ')[0];
        const plan = plans.find(item => item.name === name);
        if (!plan) return;
        result.querySelector('[data-result-price]').textContent = `PKR ${Number(plan.starting_price_pkr).toLocaleString()}${plan.price_suffix || ''}`;
        result.querySelector('[data-result-copy]').textContent = plan.description;
        result.querySelector('[data-result-link]').href = '#contact';
        result.querySelector('[data-result-link]').dataset.planChoice = plan.name;
      }).observe(result, {attributes: true, attributeFilter: ['hidden']});
    } catch (_) {}
  }
  if (!form) return;
  const status = form.querySelector('.form-status');
  const finePrint = form.querySelector('.fine-print');
  const button = form.querySelector('button[type="submit"]');
  const showPopup = (message, succeeded) => {
    document.querySelector('[data-form-popup]')?.remove();
    const popup = document.createElement('div');
    popup.dataset.formPopup = '';
    popup.setAttribute('role', 'alert');
    popup.setAttribute('aria-live', 'assertive');
    popup.textContent = message;
    Object.assign(popup.style, {
      position: 'fixed',
      zIndex: '9999',
      right: '24px',
      bottom: '24px',
      maxWidth: 'min(420px, calc(100vw - 48px))',
      padding: '16px 20px',
      borderRadius: '12px',
      color: '#fff',
      background: succeeded ? '#177245' : '#b42318',
      boxShadow: '0 16px 40px rgba(0, 0, 0, .25)',
      font: '600 15px/1.45 system-ui, sans-serif'
    });
    document.body.append(popup);
    window.setTimeout(() => popup.remove(), 6000);
  };
  button.textContent = 'Send enquiry ↗';
  if (finePrint) finePrint.textContent = 'Your enquiry will be securely saved and sent to the Nexum team.';
  const trap = document.createElement('input');
  trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.setAttribute('aria-hidden', 'true'); trap.style.cssText = 'position:absolute;left:-9999px';
  form.append(trap);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true; status.textContent = 'Sending your enquiry…';
    try {
      const response = await fetch('/api/leads', {method: 'POST', headers: {'Accept': 'application/json'}, body: new FormData(form)});
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to send your enquiry.');
      form.reset();
      status.textContent = payload.message;
      showPopup('Your form was submitted successfully.', true);
    } catch (error) {
      const message = error.message || 'Unable to send your enquiry. Please try again.';
      status.textContent = message;
      showPopup(`Your form was not submitted. ${message}`, false);
    } finally { button.disabled = false; }
  });
})();
