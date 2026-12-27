import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CopyButton } from './copy-button';

/** One example: what it shows, the live carousel, and the markup behind it. */
@Component({
  selector: 'demo-example',
  imports: [CopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [id]="anchor()" [attr.aria-labelledby]="anchor() + '-title'">
      <h2 [id]="anchor() + '-title'">{{ heading() }}</h2>
      <p>{{ about() }}</p>
      <ng-content />
      <details>
        <summary>Show the code</summary>
        <div class="code">
          <pre tabindex="0"><code>{{ code() }}</code></pre>
          <demo-copy-button [value]="code()" />
        </div>
      </details>
    </section>
  `,
  styles: `
    section {
      padding-block: 2.5rem;
      border-top: 1px solid var(--line);
      scroll-margin-top: 0;
    }

    h2 {
      margin: 0;
      font-size: 1.375rem;
      font-weight: 600;
      line-height: 1.3;
      letter-spacing: -0.015em;
      text-wrap: balance;
    }

    p {
      max-width: 62ch;
      margin: 0.375rem 0 1.25rem;
      color: var(--muted);
      text-wrap: pretty;
    }

    details {
      margin-top: 1rem;
    }

    summary {
      width: fit-content;
      padding-block: 0.375rem;
      color: var(--accent);
      font-size: 0.9375rem;
      font-weight: 500;
      cursor: pointer;
    }

    .code {
      position: relative;
      margin-top: 0.5rem;
    }

    pre {
      margin: 0;
      padding: 1rem 1.125rem;
      overflow-x: auto;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--surface);
      line-height: 1.6;
      tab-size: 2;
    }

    demo-copy-button {
      display: block;
      margin-top: 0.5rem;
    }
  `,
})
export class Example {
  readonly anchor = input.required<string>();
  readonly heading = input.required<string>();
  readonly about = input.required<string>();
  readonly code = input.required<string>();
}
