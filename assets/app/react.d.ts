import type { ComponentPropsWithoutRef, ReactElement, ReactNode, RefObject } from 'react';
type Drawn = string | Node;
type Way = { title?: string; text?: string; action?: string; onAction?: () => void };
export function el(tag: string, props?: Record<string, unknown>, ...kids: (Drawn | null | undefined)[]): HTMLElement;
export function announce(text: string): void;
export interface Column<T> {
  key: Extract<keyof T, string>;
  label: string;
  type?: 'text' | 'number';
  width?: string;
  hide?: 'phone' | 'tablet';
  format?(value: any, row: T): string;
  render?(value: any, row: T): Drawn;
  sortBy?(row: T): string | number | null;
}
export interface TableApi<T> {
  focus(): void;
  step(n: number): T | null;
  clearSelection(): void;
  columns(keys?: string[] | null): void;
  flash(ids: string[]): void;
  refresh(): void;
  readonly view: T[];
}
export function DataTable<T extends object>(props: {
  rows?: T[];
  columns: Column<T>[];
  id?: string;
  label: string;
  noun?: [string, string];
  sort?: { key: string; dir?: 1 | -1 };
  bulk?: { label: string; danger?: boolean; run(rows: T[]): void }[];
  sub?(row: T): Drawn;
  onOpen?(row: T): void;
  empty?: Way;
  error?: Way;
  onClear?(): void;
  status?: 'loading' | 'ready' | 'error';
  query?: string;
  filter?(row: T): boolean;
  current?: string | null;
  picker?: boolean;
  shown?: string[];
  onColumns?(keys: string[]): void;
  api?: { current: TableApi<T> | null };
  className?: string;
}): ReactElement;
export function SidePanel(
  props: Omit<ComponentPropsWithoutRef<'aside'>, 'title'> & {
    open: boolean;
    title: string;
    onClose(): void;
    onStep?(n: 1 | -1): void;
    behind?: RefObject<HTMLElement | null>[];
  },
): ReactElement;
export function Board<C extends { id: string; col: string; title: string }>(props: {
  columns: { id: string; name: string }[];
  cards: C[];
  body?(card: C): Drawn | null;
  onOpen?(card: C): void;
  onChange?(next: C[], info: { before: C[]; card: C }): void;
  none?: string;
  className?: string;
  id?: string;
}): ReactElement;
export function Gantt<
  T extends { id: string; name: string; s: number; n: number; after?: string[]; done?: boolean },
>(props: {
  tasks: T[];
  start: Date;
  days: number;
  today?: number;
  off?(day: number): boolean;
  label?: string;
  onChange?(next: T[], info: { before: T[]; text: string }): void;
  className?: string;
  id?: string;
}): ReactElement;
export function LineChart(props: {
  label: string;
  x: string[];
  series: { name: string; values: number[]; tone?: string; dashed?: boolean }[];
  format?(n: number): string;
  height?: number;
  range?: [number, number];
  limits?: { name: string; value: number; bad?: 'below' | 'above' }[];
  marks?: { at: number; text: string }[];
  className?: string;
}): ReactElement;
export function Bars(props: {
  rows: { name: string; value: number; tone?: string }[];
  format?(n: number): string;
  className?: string;
}): ReactElement;
export function Part(
  props: Omit<ComponentPropsWithoutRef<'div'>, 'children'> & { draw(root: HTMLDivElement): unknown; data?: unknown },
): ReactElement;
type Option = { label: string; value?: string; hint?: string };
export function Combobox<O extends Option>(
  props: ComponentPropsWithoutRef<'input'> & { options: O[]; onPick?(option: O): void },
): ReactElement;
type Item = '-' | { label: string; run(): void; danger?: boolean; disabled?: boolean; hint?: string };
export function MenuButton(props: ComponentPropsWithoutRef<'button'> & { items: Item[] }): ReactElement;
export function Form(
  props: Omit<ComponentPropsWithoutRef<'form'>, 'onSubmit'> & {
    save(data: Record<string, FormDataEntryValue>): Promise<unknown> | unknown;
    check?: Record<string, (value: string, data: FormData) => string | undefined>;
    words?: { changed?: string; busy?: string; done?: string; failed?: string };
    children: ReactNode;
  },
): ReactElement;
export function useCommand(
  items: { label: string; hint?: string; run(): void }[],
  options?: { placeholder?: string },
): () => void;
export function State(props: Way & { title: string; text: string }): ReactElement;
