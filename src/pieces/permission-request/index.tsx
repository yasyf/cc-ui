import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const PERMISSION_GRANT_DURATIONS = ["once", "hour", "always"] as const;

export type PermissionGrantDuration =
  (typeof PERMISSION_GRANT_DURATIONS)[number];

export const PERMISSION_REQUEST_STATES = [
  "pending",
  "granted",
  "revoked",
] as const;

export type PermissionRequestState = (typeof PERMISSION_REQUEST_STATES)[number];

export const DEFAULT_TITLE_TEXT = "Permission request";
export const DEFAULT_GRANT_ONCE_LABEL = "Grant once";
export const DEFAULT_GRANT_HOUR_LABEL = "Grant for 1 hour";
export const DEFAULT_GRANT_ALWAYS_LABEL = "Grant always";
export const DEFAULT_REVOKE_LABEL = "Revoke";
export const DEFAULT_DETAILS_OPEN_LABEL = "Show request details";
export const DEFAULT_DETAILS_CLOSE_LABEL = "Hide request details";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";

export interface PermissionRequestDetail {
  label: string;
  value: string;
}

export interface PermissionRequestResolvedDetail {
  label: string;
  value: string;
}

export interface PermissionGrantDurationInfo {
  duration: PermissionGrantDuration;
  shortLabel: string;
  badgeLabel: string;
  summaryText: string;
  announcementLabel: string;
}

export interface PermissionStatusSummary {
  state: PermissionRequestState;
  badgeLabel: string;
  agentStatus: AgentStatus;
}

export interface PermissionGrantEvent {
  duration: PermissionGrantDuration;
  durationLabel: string;
  rightLabel: string;
  scope: string;
  agentLabel: string;
  grantCount: number;
}

export interface PermissionRevokeEvent {
  previousDuration: PermissionGrantDuration;
  previousDurationLabel: string;
  rightLabel: string;
  scope: string;
  agentLabel: string;
  revokeCount: number;
}

export interface PermissionRequestModel {
  title: string;
  description?: string;
  ariaLabel: string;
  agentLabel: string;
  rightLabel: string;
  rightCode?: string;
  scope: string;
  reason: string;
  taskLabel?: string;
  impactLabel?: string;
  requestedAt?: string;
  details: readonly PermissionRequestResolvedDetail[];
  defaultGrantDuration: PermissionGrantDuration | null;
  defaultDetailsOpen: boolean;
  grantOnceLabel: string;
  grantHourLabel: string;
  grantAlwaysLabel: string;
  revokeLabel: string;
}

export interface PermissionRequestProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  agentLabel: string;
  rightLabel: string;
  rightCode?: string;
  scope: string;
  reason: string;
  taskLabel?: string;
  impactLabel?: string;
  requestedAt?: string | null;
  details?: readonly PermissionRequestDetail[];
  defaultGrantDuration?: PermissionGrantDuration | null;
  grantDuration?: PermissionGrantDuration | null;
  defaultDetailsOpen?: boolean;
  grantOnceLabel?: string;
  grantHourLabel?: string;
  grantAlwaysLabel?: string;
  revokeLabel?: string;
  onGrant?: (event: PermissionGrantEvent) => void;
  onRevoke?: (event: PermissionRevokeEvent) => void;
  className?: string;
}

const VALID_DURATIONS = new Set<string>(PERMISSION_GRANT_DURATIONS);
const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;

const DURATION_INFO: Record<
  PermissionGrantDuration,
  PermissionGrantDurationInfo
> = {
  once: {
    duration: "once",
    shortLabel: "Once",
    badgeLabel: "Granted · Once",
    summaryText: "Granted once · applies to this single action only.",
    announcementLabel: "once",
  },
  hour: {
    duration: "hour",
    shortLabel: "1 hour",
    badgeLabel: "Granted · 1 hour",
    summaryText: "Granted for 1 hour · active for 1 hour or until revoked.",
    announcementLabel: "for 1 hour",
  },
  always: {
    duration: "always",
    shortLabel: "Always",
    badgeLabel: "Granted · Always",
    summaryText: "Granted always · remains active until revoked.",
    announcementLabel: "always",
  },
};

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateSafeText(
  value: unknown,
  field: string,
  required: boolean,
  allowNull = false,
): string | undefined {
  if (value === undefined || (allowNull && value === null)) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control, bidi, or line-separator characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  return trimmed;
}

function validateGrantDuration(
  value: unknown,
  field: string,
): PermissionGrantDuration | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string" || !VALID_DURATIONS.has(value)) {
    throw new TypeError(
      `${field} must be one of ${PERMISSION_GRANT_DURATIONS.join(", ")} or null`,
    );
  }
  return value as PermissionGrantDuration;
}

export function getGrantDurationInfo(
  duration: PermissionGrantDuration,
): PermissionGrantDurationInfo {
  if (!VALID_DURATIONS.has(duration)) {
    throw new TypeError(
      `duration must be one of ${PERMISSION_GRANT_DURATIONS.join(", ")}`,
    );
  }
  return DURATION_INFO[duration];
}

export function getPermissionStatusSummary(
  state: PermissionRequestState,
  duration: PermissionGrantDuration | null,
): PermissionStatusSummary {
  if (state === "granted") {
    if (!duration || !VALID_DURATIONS.has(duration)) {
      throw new TypeError(
        "granted state requires a valid PermissionGrantDuration",
      );
    }
    return {
      state: "granted",
      badgeLabel: DURATION_INFO[duration].badgeLabel,
      agentStatus: "done",
    };
  }
  if (state === "revoked") {
    return {
      state: "revoked",
      badgeLabel: "Permission revoked",
      agentStatus: "stopped",
    };
  }
  if (state === "pending") {
    return {
      state: "pending",
      badgeLabel: "Permission requested",
      agentStatus: "waiting",
    };
  }
  throw new TypeError(
    `state must be one of ${PERMISSION_REQUEST_STATES.join(", ")}`,
  );
}

export function validatePermissionRequestProps(
  props: PermissionRequestProps,
): void {
  if (!isPlainObject(props)) {
    throw new TypeError("PermissionRequest props must be an object");
  }

  validateSafeText(props.title, "title", false);
  validateSafeText(props.description, "description", false);
  validateSafeText(props.ariaLabel, "ariaLabel", false);
  validateSafeText(props.agentLabel, "agentLabel", true);
  validateSafeText(props.rightLabel, "rightLabel", true);
  validateSafeText(props.rightCode, "rightCode", false);
  validateSafeText(props.scope, "scope", true);
  validateSafeText(props.reason, "reason", true);
  validateSafeText(props.taskLabel, "taskLabel", false);
  validateSafeText(props.impactLabel, "impactLabel", false);
  validateSafeText(props.requestedAt, "requestedAt", false, true);
  validateSafeText(props.grantOnceLabel, "grantOnceLabel", false);
  validateSafeText(props.grantHourLabel, "grantHourLabel", false);
  validateSafeText(props.grantAlwaysLabel, "grantAlwaysLabel", false);
  validateSafeText(props.revokeLabel, "revokeLabel", false);

  validateGrantDuration(props.defaultGrantDuration, "defaultGrantDuration");
  validateGrantDuration(props.grantDuration, "grantDuration");

  if (
    props.defaultDetailsOpen !== undefined &&
    typeof props.defaultDetailsOpen !== "boolean"
  ) {
    throw new TypeError("defaultDetailsOpen must be a boolean");
  }

  if (props.details !== undefined) {
    if (!Array.isArray(props.details)) {
      throw new TypeError("details must be an array");
    }
    for (let i = 0; i < props.details.length; i++) {
      const detail = props.details[i];
      if (!isPlainObject(detail)) {
        throw new TypeError(`details[${i}] must be an object`);
      }
      validateSafeText(detail.label, `details[${i}].label`, true);
      validateSafeText(detail.value, `details[${i}].value`, true);
    }
  }

  if (props.onGrant !== undefined && typeof props.onGrant !== "function") {
    throw new TypeError("onGrant must be a function");
  }
  if (props.onRevoke !== undefined && typeof props.onRevoke !== "function") {
    throw new TypeError("onRevoke must be a function");
  }
}

export function buildPermissionRequestModel(
  props: PermissionRequestProps,
): PermissionRequestModel {
  validatePermissionRequestProps(props);

  const title =
    validateSafeText(props.title, "title", false) ?? DEFAULT_TITLE_TEXT;
  const description = validateSafeText(props.description, "description", false);
  const agentLabel = validateSafeText(props.agentLabel, "agentLabel", true)!;
  const rightLabel = validateSafeText(props.rightLabel, "rightLabel", true)!;
  const rightCode = validateSafeText(props.rightCode, "rightCode", false);
  const scope = validateSafeText(props.scope, "scope", true)!;
  const reason = validateSafeText(props.reason, "reason", true)!;
  const taskLabel = validateSafeText(props.taskLabel, "taskLabel", false);
  const impactLabel = validateSafeText(props.impactLabel, "impactLabel", false);
  const requestedAt = validateSafeText(
    props.requestedAt,
    "requestedAt",
    false,
    true,
  );
  const ariaLabel =
    validateSafeText(props.ariaLabel, "ariaLabel", false) ??
    `${title} · ${rightLabel}`;

  const details: PermissionRequestResolvedDetail[] = (props.details ?? []).map(
    (detail, i) => ({
      label: validateSafeText(detail.label, `details[${i}].label`, true)!,
      value: validateSafeText(detail.value, `details[${i}].value`, true)!,
    }),
  );

  const defaultGrantDuration =
    validateGrantDuration(props.defaultGrantDuration, "defaultGrantDuration") ??
    null;

  return {
    title,
    description,
    ariaLabel,
    agentLabel,
    rightLabel,
    rightCode,
    scope,
    reason,
    taskLabel,
    impactLabel,
    requestedAt,
    details,
    defaultGrantDuration,
    defaultDetailsOpen: props.defaultDetailsOpen ?? false,
    grantOnceLabel:
      validateSafeText(props.grantOnceLabel, "grantOnceLabel", false) ??
      DEFAULT_GRANT_ONCE_LABEL,
    grantHourLabel:
      validateSafeText(props.grantHourLabel, "grantHourLabel", false) ??
      DEFAULT_GRANT_HOUR_LABEL,
    grantAlwaysLabel:
      validateSafeText(props.grantAlwaysLabel, "grantAlwaysLabel", false) ??
      DEFAULT_GRANT_ALWAYS_LABEL,
    revokeLabel:
      validateSafeText(props.revokeLabel, "revokeLabel", false) ??
      DEFAULT_REVOKE_LABEL,
  };
}

function getRootActiveElement(el: HTMLElement | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root instanceof ShadowRoot || root instanceof Document) {
    return root.activeElement;
  }
  return el.ownerDocument?.activeElement ?? null;
}

function isRepeatGuardedKey(key: string): boolean {
  return (
    key === "Enter" || key === " " || key === "Spacebar" || key === "Escape"
  );
}

function PermissionKeyIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
    >
      <circle cx="5.5" cy="8" r="3" />
      <path d="M8.5 8h6" />
      <path d="M12.5 8v2.25" />
      <path d="M14.5 8v1.5" />
    </svg>
  );
}

type PendingFocusTarget = "revoke" | "grant-once";

const ACTION_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

export function PermissionRequest(props: PermissionRequestProps) {
  const model = buildPermissionRequestModel(props);
  const { onGrant, onRevoke, className } = props;
  const isControlled = props.grantDuration !== undefined;

  const baseId = React.useId();
  const detailsTriggerId = `${baseId}-details-trigger`;
  const detailsRegionId = `${baseId}-details-region`;
  const rightHeadingId = `${baseId}-right-heading`;

  const [uncontrolledDuration, setUncontrolledDuration] =
    React.useState<PermissionGrantDuration | null>(model.defaultGrantDuration);
  const [hasBeenRevoked, setHasBeenRevoked] = React.useState(false);
  const [lastRevokedDuration, setLastRevokedDuration] =
    React.useState<PermissionGrantDuration | null>(null);
  const [detailsOpen, setDetailsOpen] = React.useState(
    model.defaultDetailsOpen,
  );
  const [grantCount, setGrantCount] = React.useState(0);
  const [revokeCount, setRevokeCount] = React.useState(0);
  const [focusSeq, setFocusSeq] = React.useState(0);

  const activeDuration: PermissionGrantDuration | null = isControlled
    ? (props.grantDuration ?? null)
    : uncontrolledDuration;
  const isFolded = activeDuration !== null;
  const requestState: PermissionRequestState = isFolded
    ? "granted"
    : hasBeenRevoked
      ? "revoked"
      : "pending";
  const activeDurationInfo = activeDuration
    ? getGrantDurationInfo(activeDuration)
    : null;
  const statusSummary = getPermissionStatusSummary(
    requestState,
    activeDuration,
  );

  const [liveStatus, setLiveStatus] = React.useState<string>(() => {
    if (activeDurationInfo) {
      return `${activeDurationInfo.badgeLabel}: ${model.rightLabel} for ${model.agentLabel}.`;
    }
    return `Permission requested: ${model.rightLabel} (${model.scope}) for ${model.agentLabel}.`;
  });

  const pendingFocusRef = React.useRef<PendingFocusTarget | null>(null);
  const revokeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const grantOnceButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const detailsWrapperRef = React.useRef<HTMLDivElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);

  const scheduleFocus = React.useCallback((target: PendingFocusTarget) => {
    pendingFocusRef.current = target;
    setFocusSeq((seq) => seq + 1);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    if (target === "revoke" && isFolded && revokeButtonRef.current) {
      revokeButtonRef.current.focus();
    } else if (
      target === "grant-once" &&
      !isFolded &&
      grantOnceButtonRef.current
    ) {
      grantOnceButtonRef.current.focus();
    }
  }, [focusSeq, isFolded]);

  const handleRootKeyDownCapture = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.repeat && isRepeatGuardedKey(event.key)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleGrant = (duration: PermissionGrantDuration) => {
    const info = getGrantDurationInfo(duration);
    const nextGrantCount = grantCount + 1;
    if (!isControlled) {
      setUncontrolledDuration(duration);
    }
    setHasBeenRevoked(false);
    setDetailsOpen(false);
    setGrantCount(nextGrantCount);
    setLiveStatus(
      `Granted ${info.announcementLabel}: ${model.rightLabel} (${model.scope}) for ${model.agentLabel}. ${info.summaryText}`,
    );
    scheduleFocus("revoke");
    onGrant?.({
      duration,
      durationLabel: info.shortLabel,
      rightLabel: model.rightLabel,
      scope: model.scope,
      agentLabel: model.agentLabel,
      grantCount: nextGrantCount,
    });
  };

  const handleRevoke = () => {
    if (!activeDuration) return;
    const prevInfo = getGrantDurationInfo(activeDuration);
    const nextRevokeCount = revokeCount + 1;
    setLastRevokedDuration(activeDuration);
    if (!isControlled) {
      setUncontrolledDuration(null);
    }
    setHasBeenRevoked(true);
    setRevokeCount(nextRevokeCount);
    setLiveStatus(
      `Revoked ${prevInfo.announcementLabel} grant for ${model.rightLabel}. Permission request reopened.`,
    );
    scheduleFocus("grant-once");
    onRevoke?.({
      previousDuration: activeDuration,
      previousDurationLabel: prevInfo.shortLabel,
      rightLabel: model.rightLabel,
      scope: model.scope,
      agentLabel: model.agentLabel,
      revokeCount: nextRevokeCount,
    });
  };

  const handleDetailsKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key !== "Escape" || !detailsOpen) return;
    if (event.repeat) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const active = getRootActiveElement(detailsWrapperRef.current);
    if (active && detailsWrapperRef.current?.contains(active)) {
      event.preventDefault();
      event.stopPropagation();
      setDetailsOpen(false);
      detailsTriggerRef.current?.focus();
    }
  };

  const grantOptions: ReadonlyArray<{
    duration: PermissionGrantDuration;
    label: string;
    variant: "default" | "outline";
    ref?: React.Ref<HTMLButtonElement>;
  }> = [
    {
      duration: "once",
      label: model.grantOnceLabel,
      variant: "default",
      ref: grantOnceButtonRef,
    },
    {
      duration: "hour",
      label: model.grantHourLabel,
      variant: "outline",
    },
    {
      duration: "always",
      label: model.grantAlwaysLabel,
      variant: "outline",
    },
  ];

  return (
    <AgentPieceCard
      piece="permission-request"
      title={model.title}
      description={isFolded ? undefined : model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="permission-request"
        data-grant-state={requestState}
        data-grant-duration={activeDuration ?? "none"}
        data-folded={isFolded ? "true" : "false"}
        data-grant-count={String(grantCount)}
        data-revoke-count={String(revokeCount)}
        onKeyDownCapture={handleRootKeyDownCapture}
        className="flex min-w-0 flex-col gap-3"
      >
        {/* Folded granted summary strip */}
        {isFolded && activeDurationInfo ? (
          <section
            aria-label="Granted permission summary"
            data-slot="permission-folded-bar"
            className="flex min-w-0 flex-col gap-3 rounded-lg border border-emerald-600/35 bg-emerald-500/5 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-400/35 dark:bg-emerald-400/10"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
                <Badge
                  variant="outline"
                  data-slot="permission-duration-badge"
                  className="border-emerald-700/40 bg-emerald-600/10 font-semibold text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-200"
                >
                  {activeDurationInfo.badgeLabel}
                </Badge>
                {model.rightCode ? (
                  <Badge
                    variant="secondary"
                    size="compact"
                    data-slot="permission-folded-code"
                    className="font-mono"
                  >
                    {model.rightCode}
                  </Badge>
                ) : null}
              </div>
              <p
                data-slot="permission-folded-right"
                className="m-0 min-w-0 text-sm font-medium leading-snug text-foreground [overflow-wrap:anywhere]"
              >
                {model.rightLabel}
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {model.scope} · {model.agentLabel}
                </span>
              </p>
              <p
                data-slot="permission-duration-summary"
                className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {activeDurationInfo.summaryText}
              </p>
            </div>

            <div className="flex min-w-0 shrink-0 items-center">
              <Button
                ref={revokeButtonRef}
                type="button"
                variant="outline"
                data-permission-revoke=""
                aria-label={`${model.revokeLabel}: ${model.rightLabel}`}
                onClick={handleRevoke}
                className={ACTION_BUTTON_CLASS}
              >
                {model.revokeLabel}
              </Button>
            </div>
          </section>
        ) : null}

        {/* Expanded request body (folds away cleanly via shared Collapsible when granted) */}
        <Collapsible
          open={!isFolded}
          className={isFolded ? "hidden" : undefined}
        >
          <CollapsibleContent data-slot="permission-request-body">
            <div className="flex min-w-0 flex-col gap-3.5">
            {/* Status header bar */}
            <div
              data-slot="permission-status-bar"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    requestState === "revoked"
                      ? "bg-muted-foreground"
                      : "bg-amber-600 dark:bg-amber-400",
                  )}
                />
                <AgentStatusBadge
                  status={statusSummary.agentStatus}
                  label={statusSummary.badgeLabel}
                  slot="permission-status-badge"
                  size="default"
                />
                {model.impactLabel ? (
                  <Badge
                    variant="outline"
                    data-slot="permission-impact-badge"
                  >
                    {model.impactLabel}
                  </Badge>
                ) : null}
              </div>
              <span
                data-slot="permission-requested-at"
                className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {model.requestedAt ?? TIME_NOT_RECORDED_TEXT}
              </span>
            </div>

            {/* Revoked confirmation banner when reopened via Revoke */}
            {requestState === "revoked" && lastRevokedDuration ? (
              <p
                data-slot="permission-revoked-note"
                className="m-0 min-w-0 rounded-md border bg-muted/50 px-3 py-2 text-xs text-foreground [overflow-wrap:anywhere]"
              >
                Previous grant (
                {getGrantDurationInfo(lastRevokedDuration).shortLabel}) was
                revoked. Review the requested right and choose a duration below
                if still needed.
              </p>
            ) : null}

            {/* Exact requested right box */}
            <section
              aria-labelledby={rightHeadingId}
              data-slot="permission-right-box"
              className="flex min-w-0 flex-col gap-3 rounded-lg border bg-muted/35 p-3.5"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <PermissionKeyIcon className="mt-0.5 text-foreground" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="min-w-0 text-xs font-medium tracking-wide text-muted-foreground uppercase [overflow-wrap:anywhere]">
                    Requested right
                  </span>
                  <h3
                    id={rightHeadingId}
                    data-slot="permission-right-label"
                    className="m-0 min-w-0 text-sm font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
                  >
                    {model.rightLabel}
                  </h3>
                  {model.rightCode ? (
                    <div className="pt-0.5">
                      <code
                        data-slot="permission-right-code"
                        className="inline-block max-w-full rounded border bg-background px-1.5 py-0.5 font-mono text-xs text-foreground [overflow-wrap:anywhere]"
                      >
                        {model.rightCode}
                      </code>
                    </div>
                  ) : null}
                </div>
              </div>

              <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 border-t pt-2.5 text-sm">
                <div className="flex min-w-0 flex-col gap-0.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Scope
                  </dt>
                  <dd
                    data-slot="permission-scope"
                    className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]"
                  >
                    {model.scope}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Requested by
                  </dt>
                  <dd
                    data-slot="permission-agent"
                    className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]"
                  >
                    {model.agentLabel}
                    {model.taskLabel ? (
                      <span className="text-muted-foreground">
                        {" "}
                        · {model.taskLabel}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Why now
                  </dt>
                  <dd
                    data-slot="permission-reason"
                    className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]"
                  >
                    {model.reason}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Optional collapsible technical details */}
            {model.details.length > 0 ? (
              <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen}>
                <div
                  ref={detailsWrapperRef}
                  onKeyDown={handleDetailsKeyDown}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <div>
                    <CollapsibleTrigger asChild>
                      <Button
                        ref={detailsTriggerRef}
                        id={detailsTriggerId}
                        type="button"
                        variant="ghost"
                        size="sm"
                        data-permission-details-trigger=""
                        className={cn(
                          ACTION_BUTTON_CLASS,
                          "justify-start px-2.5! text-xs text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <AgentChevron open={detailsOpen} />
                        <span>
                          {detailsOpen
                            ? DEFAULT_DETAILS_CLOSE_LABEL
                            : DEFAULT_DETAILS_OPEN_LABEL}{" "}
                          ({model.details.length})
                        </span>
                      </Button>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>
                    <div
                      id={detailsRegionId}
                      role="region"
                      aria-labelledby={detailsTriggerId}
                      data-slot="permission-details-region"
                      tabIndex={-1}
                      className="rounded-lg border bg-background p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 text-xs">
                        {model.details.map((detail, idx) => (
                          <div
                            key={`${detail.label}-${idx}`}
                            data-slot="permission-detail-row"
                            className="flex min-w-0 flex-col gap-0.5 sm:grid sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2"
                          >
                            <dt className="font-medium text-muted-foreground [overflow-wrap:anywhere]">
                              {detail.label}
                            </dt>
                            <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                              {detail.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ) : null}

            {/* Grant duration action controls */}
            <div
              role="group"
              aria-label="Grant duration"
              data-slot="permission-grant-actions"
              className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5"
            >
              {grantOptions.map((option) => (
                <Button
                  key={option.duration}
                  ref={option.ref}
                  type="button"
                  variant={option.variant}
                  data-permission-grant={option.duration}
                  onClick={() => handleGrant(option.duration)}
                  className={ACTION_BUTTON_CLASS}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Accessible polite live status announcement */}
        <p
          role="status"
          aria-live="polite"
          data-slot="permission-live-status"
          className="sr-only"
        >
          {liveStatus}
        </p>
      </div>
    </AgentPieceCard>
  );
}
