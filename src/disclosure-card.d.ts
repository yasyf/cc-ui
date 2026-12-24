export interface DisclosureCardRow {
  label: string;
  value: string;
}

export interface DisclosureCardSpec {
  title: string;
  summary?: string;
  meta?: string;
  body?: string;
  details?: readonly DisclosureCardRow[];
  renderBody?: (container: HTMLElement, open: boolean) => void | (() => void);
  defaultOpen?: boolean;
  expandLabel?: string;
  collapseLabel?: string;
  triggerAriaLabel?: string;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface DisclosureCardHandle {
  isOpen(): boolean;
  setOpen(open: boolean): void;
  toggle(): void;
  update(patch: Partial<DisclosureCardSpec>): void;
  unmount(): void;
  destroy(): void;
}

export function mountDisclosureCard(
  host: HTMLElement,
  spec: DisclosureCardSpec,
): DisclosureCardHandle;

export { mountDisclosureCard as mount };
