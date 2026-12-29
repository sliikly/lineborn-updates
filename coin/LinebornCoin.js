// Lineborn • 240 frames, 60 fps. Keep this script beside the three assets.
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const period = 4;
  const time = side => {
    if (side === 'Joop') return 0;
    if (side === 'X') return period / 2;
    throw new TypeError('Expected "Joop" or "X"');
  };

  class LinebornCoin {
    #pane = document.createElement('span');
    #video = document.createElement('video');
    #stills = { Joop: new Image(), X: new Image() };
    #side = 'Joop';
    #epoch = 0;
    #frame = 0;
    #timer = 0;
    #resolve = null;
    #target = null;

    constructor(host, folder = base) {
      const src = name => new URL(name, new URL(folder, document.baseURI)).href;
      const v = this.#video;
      const pane = this.#pane;
      pane.style.cssText = 'display:block;position:relative;box-sizing:content-box;width:100%;height:0;padding-top:100%;pointer-events:none';
      pane.setAttribute('role', 'img');
      v.muted = v.defaultMuted = v.playsInline = v.loop = true;
      v.disablePictureInPicture = true;
      v.preload = 'auto';
      for (const el of [v, ...Object.values(this.#stills)]) {
        el.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain;opacity:0';
        el.setAttribute('aria-hidden', 'true');
        el.draggable = false;
        pane.append(el);
      }
      host.append(pane);
      for (const [side, img] of Object.entries(this.#stills)) img.src = src(side + '.png');
      v.src = src('Lineborn-Coin.webm');
      v.onerror = () => this.reset(this.#target || this.#side || 'Joop');
      this.reset();
    }

    _show(side) {
      this.#side = side;
      this.#pane.setAttribute('aria-label', side ? 'Монета Lineborn · ' + side : 'Монета Lineborn обертається');
      for (const [name, img] of Object.entries(this.#stills)) img.style.opacity = name === side ? '1' : '0';
      this.#video.style.opacity = side ? '0' : '1';
    }

    _cancel(result = null) {
      ++this.#epoch;
      cancelAnimationFrame(this.#frame);
      clearTimeout(this.#timer);
      if (this.#resolve) this.#resolve(result);
      this.#resolve = this.#target = null;
    }

    reset(side = 'Joop') {
      const position = time(side);
      this._cancel(side === this.#target ? side : null);
      const v = this.#video;
      v.pause();
      this._show(side);
      if (!v.error && v.currentTime !== position) v.currentTime = position;
    }

    async _play(id, rate) {
      const v = this.#video;
      v.playbackRate = rate;
      try {
        if (v.error) throw v.error;
        await v.play();
        if (id !== this.#epoch) return false;
        this._show(null);
        return true;
      } catch {
        if (id === this.#epoch) this.reset(this.#target || this.#side || 'Joop');
        return false;
      }
    }

    spin() {
      this._cancel();
      return this._play(this.#epoch, 1);
    }

    // Play continuously through at least one revolution. Change speed, never scrub frames.
    toss(side) {
      const end = time(side);
      this._cancel();
      const id = this.#epoch;
      const v = this.#video;
      const rate = v.paused ? 0.55 : v.playbackRate;
      let previous = this.#side ? time(this.#side) : v.currentTime;
      let distance = 0;
      const total = period + ((end - previous + period) % period);
      const tick = () => {
        if (id !== this.#epoch) return;
        const now = v.currentTime;
        const delta = now - previous;
        distance += delta < -period / 2 ? delta + period : Math.max(0, delta);
        previous = now;
        const left = total - distance;
        if (left < 1 / 120) return this.reset(side);
        const speed = Math.min(4, Math.sqrt(rate ** 2 + 18 * distance), Math.sqrt(8 * left));
        const next = Math.max(0.4, speed);
        if (Math.abs(v.playbackRate - next) > 0.04) v.playbackRate = next;
        this.#frame = requestAnimationFrame(tick);
      };
      return new Promise(resolve => {
        this.#resolve = resolve;
        this.#target = side;
        // A hidden window or a stalled decoder must not block a match indefinitely.
        this.#timer = setTimeout(() => { if (id === this.#epoch) this.reset(side); }, 6500);
        this._play(id, rate).then(started => {
          if (started && id === this.#epoch) tick();
        });
      });
    }

    destroy() {
      this._cancel();
      this.#video.onerror = null;
      this.#video.pause();
      this.#video.removeAttribute('src');
      this.#video.load();
      this.#pane.remove();
    }
  }

  window.LinebornCoin = LinebornCoin;
})();
