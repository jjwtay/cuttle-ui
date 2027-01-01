/** The bar under a data grid with its pages. It loads when the app sets `pageSizes`. */
import "../../pagination.js";
import "../../select.js";
import { space } from "../css.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { register } from "../register.js";
import { GridPart } from "./grid-part.js";
import { fillIn } from "../fill-in.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { GridLabels } from "./labels.js";
import type { Page } from "../page-at.js";

/** What the bar shows and does. */
export interface GridPaging extends Page {
  readonly sizes: readonly number[];
  readonly size: number;
  /** How many rows there are on all pages. */
  readonly count: number;
  readonly labels: Partial<GridLabels>;
  readonly language: string;
  /** Goes to a page, with this many rows. */
  readonly go: (page: number, size: number) => void;
}

/** See the top of the file. */
class GridPages extends GridPart {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    paging: { attribute: false },
  };
  declare paging: GridPaging;
  protected override readonly css = `
    :host { display: block; container-type: inline-size; }
    [part="content"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: ${space(8)} ${space(16)}; min-height: 32px; }
    /* Without room for one line, each line is in the middle. */
    @container (max-width: 600px) { [part="content"] { justify-content: center; } }
    .size { display: flex; align-items: center; gap: ${space(8)}; }
    cuttle-select { width: 88px; }
  `;

  protected override render(): unknown {
    const { sizes, size, page, pages, start, end, count, language, go } = this.paging;
    const labels = { ...DEFAULT_LABELS, ...this.paging.labels };
    const range = { from: count === 0 ? 0 : start + 1, to: end, all: count };
    const resized = (event: Event): void => {
      const next = Number((event.currentTarget as HTMLInputElement).value);
      // The first row stays in view.
      if (next && next !== size) go(Math.floor(start / next) + 1, next);
    };
    const moved = (event: Event): void => {
      event.stopPropagation();
      go((event.currentTarget as HTMLElement & { readonly page: number }).page, size);
    };
    return html`<div part="content">
      ${
        sizes.length > 1
          ? html`<div class="size">
              <span aria-hidden="true">${labels.pageSize}</span>
              <cuttle-select
                part="size"
                size="small"
                aria-label=${labels.pageSize}
                .value=${String(size)}
                @change=${resized}
              >
                ${sizes.map(
                  (one) => html`<cuttle-option .value=${String(one)}>${one}</cuttle-option>`,
                )}
              </cuttle-select>
            </div>`
          : nothing
      }
      <span part="range" role="status">${fillIn(labels.range, range, language)}</span>
      <cuttle-pagination
        part="pagination"
        size="small"
        .label=${labels.pages}
        .pageLabel=${labels.page}
        .previousLabel=${labels.previousPage}
        .nextLabel=${labels.nextPage}
        .page=${page}
        .pages=${pages}
        @change=${moved}
      ></cuttle-pagination>
    </div>`;
  }
}

/** Registers the bar. */
export const loadPages = (): void => register("cuttle-grid-pages", GridPages);
