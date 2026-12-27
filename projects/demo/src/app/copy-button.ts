import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';

@Component({
  selector: 'demo-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="action" (click)="copy()"><span aria-live="polite">{{ text[state()] }}</span></button>`,
})
export class CopyButton {
  readonly value = input.required<string>();

  protected readonly state = signal<'idle' | 'done' | 'failed'>('idle');
  protected readonly text = { idle: 'Copy', done: 'Copied', failed: 'Copy failed' };

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.value());
      this.state.set('done');
    } catch {
      this.state.set('failed');
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.state.set('idle'), 2000);
  }
}
