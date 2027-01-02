const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = html.split('<script>').slice(1).map((part) => part.split('</script>')[0]);

function createClassList() {
  const values = new Set();
  return {
    add: (value) => values.add(value),
    remove: (value) => values.delete(value),
    contains: (value) => values.has(value),
    toggle(value, force) {
      const shouldAdd = force === undefined ? !values.has(value) : Boolean(force);
      if (shouldAdd) values.add(value);
      else values.delete(value);
      return shouldAdd;
    }
  };
}

class FakeElement {
  constructor(id) {
    this.id = id;
    this.dataset = {};
    this.style = {};
    this.hidden = false;
    this.textContent = '';
    this.listeners = new Map();
    this.classList = createClassList();
  }
  addEventListener(type, callback) {
    const listeners = this.listeners.get(type) || [];
    listeners.push(callback);
    this.listeners.set(type, listeners);
  }
  click() {
    const event = { target: this, stopPropagation() {}, preventDefault() {} };
    for (const callback of this.listeners.get('click') || []) callback(event);
  }
}

function createStapleyHarness() {
  const ids = [
    'stapley', 'stapley-bubble', 'stapley-title', 'stapley-message',
    'stapley-mascot', 'stapley-tab', 'stapley-next', 'stapley-quiet',
    'stapley-close'
  ];
  const elements = Object.fromEntries(ids.map((id) => [id, new FakeElement(id)]));
  const documentListeners = new Map();
  const document = {
    getElementById: (id) => elements[id] || null,
    addEventListener(type, callback) {
      const listeners = documentListeners.get(type) || [];
      listeners.push(callback);
      documentListeners.set(type, listeners);
    }
  };
  const context = {
    document,
    setTimeout: () => 1,
    clearTimeout: () => {},
    console
  };
  const stapleyScript = scripts.find((script) => script.includes("getElementById('stapley')"));
  assert.ok(stapleyScript, 'Stapley script should exist');
  vm.runInNewContext(stapleyScript, context, { filename: 'stapley.inline.js' });
  return { elements, documentListeners };
}

test('all inline JavaScript parses without syntax errors', () => {
  assert.ok(scripts.length >= 3, 'Expected portfolio and Stapley inline scripts');
  scripts.forEach((script, index) => {
    try {
      new vm.Script(script, { filename: 'inline-' + index + '.js' });
    } catch (error) {
      throw new Error('Inline script ' + index + ' failed: ' + error.message + '\n' + error.stack);
    }
  });
});

test('desktop and game controls are present in the page markup', () => {
  for (const id of [
    'start-button', 'start-menu', 'dialog', 'dialog-title', 'dialog-content',
    'close', 'desktop-launch-devword', 'launch-terminal', 'launch-trivia',
    'launch-achievements', 'stapley-next', 'stapley-quiet', 'stapley-close',
    'stapley-tab', 'stapley-mascot'
  ]) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `Missing #${id}`);
  }
  assert.match(html, /data-open=["']about["']/);
  assert.match(html, /data-launch=["']devword["']/);
  assert.match(html, /data-open=["']architecture["']/);
  assert.match(html, /@media print[^}]*dialog/);\n  assert.match(html, /data-launch=["']devword["']/);\n  assert.match(html, /data-open=["']architecture["']/);\n  assert.match(html, /@media print[^}]*dialog/);
});

test('Stapley initializes its controls and advances to another tip', () => {
  const { elements } = createStapleyHarness();
  assert.equal(elements.stapley.dataset.stapleyControlsReady, 'true');
  const initialTitle = elements['stapley-title'].textContent;
  elements['stapley-next'].click();
  assert.notEqual(elements['stapley-title'].textContent, initialTitle);
  assert.match(elements['stapley-title'].textContent, /The good stuff/);
  assert.equal(elements['stapley-bubble'].style.display, 'block');
});

test('Quiet hides Stapley speech and exposes the restore tab', () => {
  const { elements } = createStapleyHarness();
  elements['stapley-quiet'].click();
  assert.equal(elements.stapley.classList.contains('is-quiet'), true);
  assert.equal(elements['stapley-tab'].hidden, false);
});

test('Close hides Stapley and the restore tab brings it back', () => {
  const { elements } = createStapleyHarness();
  elements['stapley-close'].click();
  assert.equal(elements.stapley.classList.contains('is-hidden'), true);
  assert.equal(elements['stapley-tab'].hidden, false);

  elements['stapley-tab'].click();
  assert.equal(elements.stapley.classList.contains('is-hidden'), false);
  assert.equal(elements['stapley-bubble'].style.display, 'block');
  assert.match(elements['stapley-title'].textContent, /Reporting for duty/);
});

test('tapping the Stapley mascot restores a quiet assistant', () => {
  const { elements } = createStapleyHarness();
  elements['stapley-quiet'].click();
  elements['stapley-mascot'].click();
  assert.equal(elements.stapley.classList.contains('is-quiet'), false);
  assert.equal(elements['stapley-tab'].hidden, true);
  assert.match(elements['stapley-title'].textContent, /Back on the job/);
});

test('HTML element IDs are unique', () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicates)], [], 'Duplicate IDs: ' + [...new Set(duplicates)].join(', '));
});
