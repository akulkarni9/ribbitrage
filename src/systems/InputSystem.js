import { PHYSICS, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/constants.js';

const PREVENT_DEFAULT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyZ']);
const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);
const DOWN_KEYS = new Set(['ArrowDown', 'KeyS']);

const VIRTUAL_TO_CODES = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  down: 'ArrowDown',
  jump: 'Space',
};

/**
 * Keyboard, pointer & multi-touch virtual gamepad input system with
 * jump buffering, variable jump height, and control-flip support.
 */
export class InputSystem {
  constructor(canvas, eventBus) {
    this.canvas = canvas;
    this.eventBus = eventBus;

    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.keysReleased = new Set();

    // Virtual touch control states ('left' | 'right' | 'down' | 'jump')
    this.virtualDown = new Set();
    this.virtualPressed = new Set();
    this.virtualReleased = new Set();
    this._touchPointers = new Map(); // pointerId -> { control, el }
    this._touchUnbinders = [];

    this.jumpBufferTicks = 0;
    this.invertHorizontal = false;

    this.pointer = { x: -1, y: -1, clicked: false, moved: false };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
  }

  _onKeyDown(e) {
    if (PREVENT_DEFAULT_KEYS.has(e.code)) {
      e.preventDefault();
    }
    if (!this.keysDown.has(e.code)) {
      this.keysPressed.add(e.code);
      if (JUMP_KEYS.has(e.code)) {
        this.jumpBufferTicks = PHYSICS.JUMP_BUFFER_TICKS;
      }
      this.eventBus.emit('input:interact');
    }
    this.keysDown.add(e.code);
  }

  _onKeyUp(e) {
    this.keysDown.delete(e.code);
    this.keysReleased.add(e.code);
  }

  _onBlur() {
    this.keysDown.clear();
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.clearVirtualControls();
    this.jumpBufferTicks = 0;
  }

  _onPointerDown(e) {
    window.focus?.();
    this._updatePointerCoords(e);
    this.pointer.clicked = true;
    this.eventBus.emit('input:interact');
  }

  _onPointerMove(e) {
    this._updatePointerCoords(e);
    this.pointer.moved = true;
  }

  _updatePointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * VIRTUAL_WIDTH;
    this.pointer.y = ((e.clientY - rect.top) / rect.height) * VIRTUAL_HEIGHT;
  }

  /**
   * Programmatically toggle a virtual touch button ('left' | 'right' | 'down' | 'jump').
   */
  setVirtualControl(control, pressed) {
    const code = VIRTUAL_TO_CODES[control];
    if (!code) return;

    if (pressed) {
      if (!this.virtualDown.has(control)) {
        this.virtualDown.add(control);
        this.virtualPressed.add(code);
        if (control === 'jump') {
          this.jumpBufferTicks = PHYSICS.JUMP_BUFFER_TICKS;
        }
        this.eventBus.emit('input:interact');
      }
    } else if (this.virtualDown.has(control)) {
      this.virtualDown.delete(control);
      this.virtualReleased.add(code);
    }
  }

  clearVirtualControls() {
    for (const entry of this._touchPointers.values()) {
      entry.el?.classList?.remove('is-pressed');
    }
    this._touchPointers.clear();
    this.virtualDown.clear();
    this.virtualPressed.clear();
    this.virtualReleased.clear();
  }

  /**
   * Binds multi-touch PointerEvent handlers to [data-control] buttons inside containerEl.
   * Tracks independent pointerIds so players can run + jump simultaneously.
   */
  bindTouchControls(containerEl) {
    if (!containerEl || !containerEl.querySelectorAll) return;

    const buttons = Array.from(containerEl.querySelectorAll('[data-control]'));
    const syncPressedState = () => {
      const activeControls = new Set();
      for (const entry of this._touchPointers.values()) {
        activeControls.add(entry.control);
      }
      for (const ctrl of ['left', 'right', 'down', 'jump']) {
        this.setVirtualControl(ctrl, activeControls.has(ctrl));
      }
      for (const btn of buttons) {
        const ctrl = btn.dataset.control;
        btn.classList?.toggle('is-pressed', activeControls.has(ctrl));
      }
    };

    const releasePointer = (e) => {
      if (!this._touchPointers.has(e.pointerId)) return;
      this._touchPointers.delete(e.pointerId);
      syncPressedState();
    };

    for (const btn of buttons) {
      const onDown = (e) => {
        e.preventDefault();
        btn.setPointerCapture?.(e.pointerId);
        this._touchPointers.set(e.pointerId, { control: btn.dataset.control, el: btn });
        syncPressedState();
      };
      const onContext = (e) => e.preventDefault();

      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('pointerup', releasePointer);
      btn.addEventListener('pointercancel', releasePointer);
      btn.addEventListener('lostpointercapture', releasePointer);
      btn.addEventListener('contextmenu', onContext);

      this._touchUnbinders.push(() => {
        btn.removeEventListener('pointerdown', onDown);
        btn.removeEventListener('pointerup', releasePointer);
        btn.removeEventListener('pointercancel', releasePointer);
        btn.removeEventListener('lostpointercapture', releasePointer);
        btn.removeEventListener('contextmenu', onContext);
      });
    }
  }

  get moveAxis() {
    let raw = 0;
    for (const k of LEFT_KEYS) if (this.keysDown.has(k)) raw -= 1;
    for (const k of RIGHT_KEYS) if (this.keysDown.has(k)) raw += 1;
    if (this.virtualDown.has('left')) raw -= 1;
    if (this.virtualDown.has('right')) raw += 1;
    raw = Math.max(-1, Math.min(1, raw));
    return this.invertHorizontal ? -raw : raw;
  }

  get downHeld() {
    if (this.virtualDown.has('down')) return true;
    for (const k of DOWN_KEYS) {
      if (this.keysDown.has(k)) return true;
    }
    return false;
  }

  get jumpHeld() {
    if (this.virtualDown.has('jump')) return true;
    for (const k of JUMP_KEYS) {
      if (this.keysDown.has(k)) return true;
    }
    return false;
  }

  get jumpJustReleased() {
    if (this.virtualReleased.has('Space')) return true;
    for (const k of JUMP_KEYS) {
      if (this.keysReleased.has(k)) return true;
    }
    return false;
  }

  get jumpBuffered() {
    return this.jumpBufferTicks > 0;
  }

  consumeJumpBuffer() {
    this.jumpBufferTicks = 0;
  }

  wasPressed(code) {
    return this.keysPressed.has(code) || this.virtualPressed.has(code);
  }

  wasAnyPressed(codes) {
    for (const c of codes) {
      if (this.keysPressed.has(c) || this.virtualPressed.has(c)) return true;
    }
    return false;
  }

  endTick() {
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.virtualPressed.clear();
    this.virtualReleased.clear();
    this.pointer.clicked = false;
    this.pointer.moved = false;
    if (this.jumpBufferTicks > 0) {
      this.jumpBufferTicks -= 1;
    }
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    for (const unbind of this._touchUnbinders) unbind();
    this._touchUnbinders.length = 0;
    this.clearVirtualControls();
  }
}
