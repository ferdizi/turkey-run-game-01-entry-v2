// Gobble Dash II — keyboard and mouse controls.
// One clear job: turn raw key and click events into the game's actions.
// Actions are edge-triggered (consume once, then gone) except sliding,
// which is held for as long as the key stays down.

const KEYMAP = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyC: 'cloak',
  KeyP: 'pause',
  KeyR: 'restart',
  KeyM: 'mute',
};

export class Controls {
  constructor(canvas) {
    this.held = new Set();
    this.queued = new Set();
    this.canvas = canvas;
    window.addEventListener('keydown', (event) => {
      const action = KEYMAP[event.code];
      if (!action) return;
      event.preventDefault();
      if (!event.repeat) this.queued.add(action);
      this.held.add(action);
    });
    window.addEventListener('keyup', (event) => {
      const action = KEYMAP[event.code];
      if (action) this.held.delete(action);
    });
    canvas.addEventListener('mousedown', (event) => {
      event.preventDefault();
      this.queued.add('jump');
      this.queued.add('any');
    });
    // Touch screens have no keyboard, so a tap jumps and starts the run,
    // the same as a mouse click.
    canvas.addEventListener('touchstart', (event) => {
      event.preventDefault();
      this.queued.add('jump');
      this.queued.add('any');
    }, { passive: false });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
  }

  sliding() {
    return this.held.has('slide');
  }

  consume(action) {
    if (this.queued.has(action)) {
      this.queued.delete(action);
      return true;
    }
    return false;
  }

  consumeJump() {
    return this.consume('jump');
  }

  consumeDash() {
    return this.consume('dash');
  }

  consumeCloak() {
    return this.consume('cloak');
  }

  consumePause() {
    return this.consume('pause');
  }

  consumeRestart() {
    return this.consume('restart');
  }

  consumeMute() {
    return this.consume('mute');
  }

  consumeAny() {
    if (this.queued.has('any') || this.queued.size > 0) {
      this.queued.clear();
      return true;
    }
    return false;
  }
}
