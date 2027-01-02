import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { AudioSystem } from '../src/systems/AudioSystem.js';
import { InputSystem } from '../src/systems/InputSystem.js';

function createMockDom() {
  const winListeners = new Map();
  const canvasListeners = new Map();

  const mockWindow = {
    addEventListener(type, fn) {
      winListeners.set(type, fn);
    },
    removeEventListener(type) {
      winListeners.delete(type);
    },
  };

  const mockCanvas = {
    width: 1152,
    height: 640,
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 576, height: 320 }),
    addEventListener(type, fn) {
      canvasListeners.set(type, fn);
    },
    removeEventListener(type) {
      canvasListeners.delete(type);
    },
  };

  return { mockWindow, mockCanvas, winListeners, canvasListeners };
}

test('InputSystem tracks movement, control-flip, jump buffer, down, pointer coords, blur, and destroy', () => {
  const origWindow = globalThis.window;
  const { mockWindow, mockCanvas, winListeners, canvasListeners } = createMockDom();
  globalThis.window = mockWindow;

  try {
    const bus = new EventBus();
    let interactions = 0;
    bus.on('input:interact', () => {
      interactions += 1;
    });

    const input = new InputSystem(mockCanvas, bus);
    const keyDown = winListeners.get('keydown');
    const keyUp = winListeners.get('keyup');
    const onBlur = winListeners.get('blur');
    const onPointerDown = canvasListeners.get('pointerdown');
    const onPointerMove = canvasListeners.get('pointermove');

    let prevented = false;
    keyDown({ code: 'ArrowRight', preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(input.moveAxis, 1);
    assert.equal(input.wasPressed('ArrowRight'), true);
    assert.equal(input.wasAnyPressed(['KeyX', 'ArrowRight']), true);
    assert.equal(input.wasAnyPressed(['KeyX', 'KeyY']), false);

    // Control inversion flips horizontal moveAxis
    input.invertHorizontal = true;
    assert.equal(input.moveAxis, -1);
    input.invertHorizontal = false;

    // Jump buffer & down key
    keyDown({ code: 'Space', preventDefault: () => {} });
    keyDown({ code: 'ArrowDown', preventDefault: () => {} });
    assert.equal(input.jumpHeld, true);
    assert.equal(input.jumpBuffered, true);
    assert.equal(input.downHeld, true);

    keyUp({ code: 'Space' });
    assert.equal(input.jumpJustReleased, true);
    assert.equal(input.jumpHeld, false);
    input.consumeJumpBuffer();
    assert.equal(input.jumpBuffered, false);
    input.jumpBufferTicks = 2;
    input.endTick();
    assert.equal(input.jumpBufferTicks, 1);
    assert.equal(input.jumpJustReleased, false);

    // Pointer maps client coordinates cleanly to 576x320 logical space
    onPointerDown({ clientX: 10 + 288, clientY: 20 + 160 });
    assert.equal(input.pointer.clicked, true);
    assert.equal(Math.round(input.pointer.x), 288);
    assert.equal(Math.round(input.pointer.y), 160);

    onPointerMove({ clientX: 10 + 100, clientY: 20 + 50 });
    assert.equal(input.pointer.moved, true);
    assert.equal(Math.round(input.pointer.x), 100);

    input.endTick();
    assert.equal(input.pointer.clicked, false);
    assert.equal(input.pointer.moved, false);
    assert.equal(input.wasPressed('ArrowRight'), false);

    // Blur clears held keys
    onBlur();
    assert.equal(input.moveAxis, 0);
    assert.equal(input.downHeld, false);

    assert.ok(interactions >= 3);
    input.destroy();
    assert.equal(winListeners.size, 0);
    assert.equal(canvasListeners.size, 0);
  } finally {
    globalThis.window = origWindow;
  }
});

test('InputSystem supports multi-touch virtual gamepad controls, variable jump release, and cleanup', () => {
  const origWindow = globalThis.window;
  const { mockWindow, mockCanvas } = createMockDom();
  globalThis.window = mockWindow;

  const makeMockBtn = (control) => {
    const listeners = new Map();
    const classes = new Set();
    return {
      dataset: { control },
      listeners,
      classes,
      captured: [],
      classList: {
        toggle(cls, on) {
          if (on) classes.add(cls);
          else classes.delete(cls);
        },
        remove(cls) {
          classes.delete(cls);
        },
      },
      setPointerCapture(id) {
        this.captured.push(id);
      },
      addEventListener(type, fn) {
        listeners.set(type, fn);
      },
      removeEventListener(type) {
        listeners.delete(type);
      },
    };
  };

  try {
    const bus = new EventBus();
    const input = new InputSystem(mockCanvas, bus);

    // Null container is safe no-op; invalid control name is safe no-op
    input.bindTouchControls(null);
    input.setVirtualControl('unknown', true);

    const btnLeft = makeMockBtn('left');
    const btnRight = makeMockBtn('right');
    const btnDown = makeMockBtn('down');
    const btnJump = makeMockBtn('jump');
    const container = {
      querySelectorAll: () => [btnLeft, btnRight, btnDown, btnJump],
    };
    input.bindTouchControls(container);

    // Multi-touch: hold RIGHT with pointer 1 while tapping JUMP with pointer 2
    let ctxPrevented = false;
    btnRight.listeners.get('contextmenu')({ preventDefault: () => { ctxPrevented = true; } });
    assert.equal(ctxPrevented, true);

    btnRight.listeners.get('pointerdown')({ pointerId: 1, preventDefault: () => {} });
    btnJump.listeners.get('pointerdown')({ pointerId: 2, preventDefault: () => {} });
    assert.equal(input.moveAxis, 1);
    assert.equal(input.jumpHeld, true);
    assert.equal(input.jumpBuffered, true);
    assert.equal(input.wasPressed('ArrowRight'), true);
    assert.equal(input.wasAnyPressed(['Space']), true);
    assert.equal(btnRight.classes.has('is-pressed'), true);
    assert.equal(btnJump.classes.has('is-pressed'), true);

    // Ghost House control-flip applies to touch movement too
    input.invertHorizontal = true;
    assert.equal(input.moveAxis, -1);
    input.invertHorizontal = false;

    // Releasing JUMP (pointer 2) triggers jumpJustReleased while RIGHT stays held!
    btnJump.listeners.get('pointerup')({ pointerId: 2 });
    assert.equal(input.jumpHeld, false);
    assert.equal(input.jumpJustReleased, true);
    assert.equal(input.moveAxis, 1);

    // Releasing an unknown pointerId is a safe no-op
    btnJump.listeners.get('pointerup')({ pointerId: 999 });

    // Hold DOWN (warp pipe) + LEFT simultaneously
    btnRight.listeners.get('pointercancel')({ pointerId: 1 });
    btnLeft.listeners.get('pointerdown')({ pointerId: 3, preventDefault: () => {} });
    btnDown.listeners.get('pointerdown')({ pointerId: 4, preventDefault: () => {} });
    assert.equal(input.moveAxis, -1);
    assert.equal(input.downHeld, true);

    input.endTick();
    assert.equal(input.jumpJustReleased, false);

    input.destroy();
    assert.equal(input.moveAxis, 0);
    assert.equal(input.downHeld, false);
    assert.equal(btnLeft.listeners.size, 0);
  } finally {
    globalThis.window = origWindow;
  }
});

test('InputSystem polls W3C Gamepad API for movement, jump, pause, reset, back, and disconnect', () => {
  const origWindow = globalThis.window;
  const origNavigatorDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const { mockWindow, mockCanvas } = createMockDom();
  globalThis.window = mockWindow;

  const makePad = ({ axes = [0, 0], pressed = [] } = {}) => {
    const buttons = Array.from({ length: 16 }, (_, idx) => ({ pressed: pressed.includes(idx) }));
    return { connected: true, id: 'Mock Xbox Controller', axes, buttons };
  };

  let currentPads = [];
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { getGamepads: () => currentPads },
  });

  try {
    const bus = new EventBus();
    const input = new InputSystem(mockCanvas, bus);

    // No connected gamepad -> returns false cleanly
    assert.equal(input.pollGamepad(), false);
    assert.equal(input.gamepadConnected, false);

    // Connect pad with stick right + A button (jump) + Start (pause)
    currentPads = [makePad({ axes: [0.85, 0], pressed: [0, 9] })];
    assert.equal(input.pollGamepad(), true); // first connection returns true
    assert.equal(input.gamepadConnected, true);
    assert.equal(input.moveAxis, 1);
    assert.equal(input.jumpHeld, true);
    assert.equal(input.jumpBuffered, true);
    assert.equal(input.wasPressed('Space'), true);
    assert.equal(input.wasPressed('KeyP'), true);

    // Control inversion applies to gamepad stick too
    input.invertHorizontal = true;
    assert.equal(input.moveAxis, -1);
    input.invertHorizontal = false;

    input.endTick();

    // Release jump + press D-pad down (13) + Y reset (3) + B back (1)
    currentPads = [makePad({ axes: [0, 0], pressed: [13, 3, 1] })];
    assert.equal(input.pollGamepad(), false); // already connected
    assert.equal(input.jumpJustReleased, true);
    assert.equal(input.downHeld, true);
    assert.equal(input.wasPressed('KeyR'), true);
    assert.equal(input.wasAnyPressed(['Escape']), true);

    input.endTick();

    // Disconnect gamepad clears held state cleanly
    currentPads = [null];
    assert.equal(input.pollGamepad(), false);
    assert.equal(input.gamepadConnected, false);
    assert.equal(input.downHeld, false);

    input.destroy();
  } finally {
    globalThis.window = origWindow;
    if (origNavigatorDesc) {
      Object.defineProperty(globalThis, 'navigator', origNavigatorDesc);
    } else {
      delete globalThis.navigator;
    }
  }
});

test('AudioSystem unlocks Web Audio graph, plays all SFX, steps 6 world chiptune loops, and mutes', () => {
  const origWindow = globalThis.window;
  let oscillatorsCreated = 0;
  let noisePlayed = 0;

  class MockAudioContext {
    constructor() {
      this.state = 'suspended';
      this.sampleRate = 44100;
      this.currentTime = 1.0;
      this.destination = {};
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    createGain() {
      return {
        gain: {
          value: 1,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }
    createOscillator() {
      oscillatorsCreated += 1;
      return {
        type: 'square',
        frequency: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
        start() {},
        stop() {},
      };
    }
    createBuffer(_ch, len) {
      const arr = new Float32Array(len);
      return { getChannelData: () => arr };
    }
    createBufferSource() {
      noisePlayed += 1;
      return { buffer: null, connect() {}, start() {}, stop() {} };
    }
    createBiquadFilter() {
      return {
        type: 'highpass',
        frequency: { setValueAtTime() {} },
        connect() {},
      };
    }
  }

  globalThis.window = { AudioContext: MockAudioContext };

  try {
    const saveMock = {
      data: { muted: false, sfxMuted: false, bgmMuted: false },
      setMuted(m) {
        this.data.muted = m;
      },
      setSfxMuted(m) {
        this.data.sfxMuted = m;
      },
      setBgmMuted(m) {
        this.data.bgmMuted = m;
      },
    };
    const audio = new AudioSystem(saveMock);

    // Play before unlock is safe no-op
    audio.play('jump');
    assert.equal(oscillatorsCreated, 0);

    audio.unlock();
    assert.equal(audio.ctx.state, 'running');

    // Play every registered SFX + unknown default
    const allSfx = [
      'jump',
      'doubleJump',
      'bonk',
      'coin',
      'coinFake',
      'coinTax',
      'powerup',
      'crumble',
      'die',
      'vineBoom',
      'flip',
      'clear',
      'fakeClear',
      'menuMove',
      'menuSelect',
      'pipe',
      'timeWarn',
      'bossHit',
      'bossDefeat',
      'laugh',
      'checkpoint',
      'pause',
      'buy',
      'achievement',
      'unknownSfx',
    ];
    for (const sfx of allSfx) audio.play(sfx);
    assert.ok(oscillatorsCreated >= 25);
    assert.ok(noisePlayed >= 3);

    // Step through all 6 world chiptune loops
    const beforeBgm = oscillatorsCreated;
    for (let w = 1; w <= 6; w++) {
      audio.startBgm(w);
      for (let t = 0; t < 24; t++) audio.update();
    }
    assert.ok(oscillatorsCreated > beforeBgm + 12);

    // Toggle mute silences playback
    assert.equal(audio.toggleMute(), true);
    const mutedCount = oscillatorsCreated;
    audio.play('jump');
    audio.update();
    assert.equal(oscillatorsCreated, mutedCount);

    assert.equal(audio.toggleMute(), false);

    // Separate BGM mute stops music while keeping SFX audible
    assert.equal(audio.toggleBgm(), true);
    audio.startBgm(1);
    const beforeMutedBgm = oscillatorsCreated;
    for (let t = 0; t < 15; t++) audio.update();
    assert.equal(oscillatorsCreated, beforeMutedBgm);
    audio.play('jump');
    assert.ok(oscillatorsCreated > beforeMutedBgm);

    // Separate SFX mute silences SFX while allowing BGM once BGM is re-enabled
    assert.equal(audio.toggleBgm(), false);
    assert.equal(audio.toggleSfx(), true);
    const beforeMutedSfx = oscillatorsCreated;
    audio.play('jump');
    assert.equal(oscillatorsCreated, beforeMutedSfx);
    for (let t = 0; t < 12; t++) audio.update();
    assert.ok(oscillatorsCreated > beforeMutedSfx);

    // Master mute cleared cleanly when toggling SFX/BGM back
    audio.toggleMute();
    assert.equal(audio.toggleSfx(), false);
    assert.equal(audio.muted, false);
    audio.toggleMute();
    assert.equal(audio.toggleBgm(), true);
    assert.equal(audio.muted, false);

    audio.stopBgm();
    assert.equal(audio.bgmPlaying, false);
  } finally {
    globalThis.window = origWindow;
  }
});
