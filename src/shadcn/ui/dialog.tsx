"use client"

import type * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"

const DIALOG_FOCUSABLE_SELECTOR =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([data-radix-focus-guard])'

function getActiveElementInRoot(node: Element): Element | null {
  const root = node.getRootNode()
  if (root && "activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement
  }
  return node.ownerDocument?.activeElement ?? null
}

function getDialogFocusables(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE_SELECTOR)
  ).filter((el) => {
    if (el.hasAttribute("data-radix-focus-guard")) return false
    if (el.getAttribute("aria-hidden") === "true") return false
    if (el.getClientRects().length === 0) return false
    return getComputedStyle(el).visibility !== "hidden"
  })
}

function canScrollVertically(
  target: EventTarget | null,
  boundary: HTMLElement,
  deltaY: number
): boolean {
  if (deltaY === 0) return false
  let node: HTMLElement | null =
    target instanceof HTMLElement
      ? target
      : target instanceof Node
        ? target.parentElement
        : null
  while (node) {
    const canScroll =
      node.scrollHeight > node.clientHeight + 1 &&
      (node === boundary ||
        /(auto|scroll)/.test(getComputedStyle(node).overflowY))
    if (canScroll) {
      if (
        deltaY > 0 &&
        node.scrollTop + node.clientHeight < node.scrollHeight - 1
      ) {
        return true
      }
      if (deltaY < 0 && node.scrollTop > 0) {
        return true
      }
    }
    if (node === boundary) break
    node = node.parentElement
  }
  return false
}

function attachOverlayScrollLock(
  overlayNode: HTMLDivElement | null
): (() => void) | void {
  if (!overlayNode) return
  const blockScroll = (event: Event) => {
    if (event.cancelable) {
      event.preventDefault()
    }
  }
  overlayNode.addEventListener("wheel", blockScroll, { passive: false })
  overlayNode.addEventListener("touchmove", blockScroll, { passive: false })
  return () => {
    overlayNode.removeEventListener("wheel", blockScroll)
    overlayNode.removeEventListener("touchmove", blockScroll)
  }
}

function attachContentScrollLock(
  contentNode: HTMLDivElement | null
): (() => void) | void {
  if (!contentNode) return
  let lastTouchY: number | null = null

  const onWheel = (event: WheelEvent) => {
    if (canScrollVertically(event.target, contentNode, event.deltaY)) {
      // Prevent shadow-root retargeted wheel events from reaching document RemoveScroll.
      event.stopPropagation()
      return
    }
    if (event.cancelable) {
      event.preventDefault()
    }
    event.stopPropagation()
  }

  const onTouchStart = (event: TouchEvent) => {
    lastTouchY = event.touches[0]?.clientY ?? null
  }

  const onTouchMove = (event: TouchEvent) => {
    const currentY = event.touches[0]?.clientY
    if (currentY === undefined || lastTouchY === null) {
      if (event.cancelable) event.preventDefault()
      event.stopPropagation()
      return
    }
    const deltaY = lastTouchY - currentY
    lastTouchY = currentY
    const canScroll =
      deltaY === 0
        ? contentNode.scrollHeight > contentNode.clientHeight + 1
        : canScrollVertically(event.target, contentNode, deltaY)
    if (canScroll) {
      event.stopPropagation()
      return
    }
    if (event.cancelable) {
      event.preventDefault()
    }
    event.stopPropagation()
  }

  const onTouchEnd = () => {
    lastTouchY = null
  }

  contentNode.addEventListener("wheel", onWheel, { passive: false })
  contentNode.addEventListener("touchstart", onTouchStart, { passive: true })
  contentNode.addEventListener("touchmove", onTouchMove, { passive: false })
  contentNode.addEventListener("touchend", onTouchEnd, { passive: true })
  contentNode.addEventListener("touchcancel", onTouchEnd, { passive: true })
  return () => {
    contentNode.removeEventListener("wheel", onWheel)
    contentNode.removeEventListener("touchstart", onTouchStart)
    contentNode.removeEventListener("touchmove", onTouchMove)
    contentNode.removeEventListener("touchend", onTouchEnd)
    contentNode.removeEventListener("touchcancel", onTouchEnd)
  }
}

function composeRefWithCleanup<T>(
  attach: (node: T | null) => (() => void) | void,
  externalRef: React.Ref<T> | undefined
): React.Ref<T> {
  if (!externalRef) return attach
  return (node: T | null) => {
    const cleanupA = attach(node)
    let cleanupB: (() => void) | void
    if (typeof externalRef === "function") {
      cleanupB = externalRef(node) ?? undefined
    } else if (externalRef && typeof externalRef === "object") {
      ;(externalRef as React.MutableRefObject<T | null>).current = node
    }
    return () => {
      cleanupA?.()
      if (typeof cleanupB === "function") {
        cleanupB()
      } else if (typeof externalRef === "function") {
        externalRef(null)
      } else if (externalRef && typeof externalRef === "object") {
        ;(externalRef as React.MutableRefObject<T | null>).current = null
      }
    }
  }
}

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      ref={composeRefWithCleanup(attachOverlayScrollLock, ref)}
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 touch-none bg-foreground/30",
        className
      )}
      {...props}
    />
  )
}

interface DialogContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content> {
  portalContainer?: Element | DocumentFragment | null
  overlayClassName?: string
  overlayProps?: Omit<
    React.ComponentProps<typeof DialogPrimitive.Overlay>,
    "className"
  >
}

function DialogContent({
  className,
  children,
  portalContainer,
  overlayClassName,
  overlayProps,
  onKeyDown,
  ref,
  ...props
}: DialogContentProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    if (event.key === "Tab") {
      const content = event.currentTarget
      const focusable = getDialogFocusables(content)
      event.preventDefault()
      if (focusable.length === 0) {
        content.focus({ preventScroll: true })
        return
      }
      const active = getActiveElementInRoot(content)
      const currentIndex =
        active instanceof HTMLElement ? focusable.indexOf(active) : -1
      const nextIndex =
        currentIndex === -1
          ? event.shiftKey
            ? focusable.length - 1
            : 0
          : (currentIndex + (event.shiftKey ? -1 : 1) + focusable.length) %
            focusable.length
      focusable[nextIndex]?.focus()
    }
  }

  return (
    <DialogPortal container={portalContainer}>
      <DialogOverlay className={overlayClassName} {...overlayProps} />
      <DialogPrimitive.Content
        ref={composeRefWithCleanup(attachContentScrollLock, ref)}
        data-slot="dialog-content"
        onKeyDown={handleKeyDown}
        className={cn(
          "bg-card text-card-foreground fixed top-[50%] left-[50%] z-50 grid w-[calc(100%-1.5rem)] max-w-lg max-h-[calc(100dvh-1.5rem)] translate-x-[-50%] translate-y-[-50%] overflow-y-auto overscroll-contain rounded-xl border shadow-lg outline-none forced-colors:focus-visible:[outline:2px_solid_Highlight]",
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-base leading-snug font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
}
