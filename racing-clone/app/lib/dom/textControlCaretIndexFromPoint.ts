/**
 * Map a viewport click/drop point to a caret index in a textarea or single-line input.
 * Uses the mirror-div technique (same idea as component/textarea-caret-position).
 */

const PROPERTIES = [
  "direction",
  "boxSizing",
  "width",
  "height",
  "overflowX",
  "overflowY",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderStyle",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "fontStretch",
  "fontSize",
  "fontSizeAdjust",
  "lineHeight",
  "fontFamily",
  "textAlign",
  "textTransform",
  "textIndent",
  "textDecoration",
  "letterSpacing",
  "wordSpacing",
  "tabSize",
] as const;

function kebabCase(prop: string): string {
  return prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

type CaretCoord = { top: number; left: number; height: number };

function getCaretCoordinates(
  element: HTMLTextAreaElement | HTMLInputElement,
  position: number,
  computed: CSSStyleDeclaration,
  debug = false,
): CaretCoord {
  const div = document.createElement("div");
  div.id = "text-control-caret-index-mirror";
  document.body.appendChild(div);

  const style = div.style;
  const isInput = element.nodeName === "INPUT";

  style.whiteSpace = "pre-wrap";
  if (!isInput) style.wordWrap = "break-word";

  style.position = "absolute";
  if (!debug) style.visibility = "hidden";

  for (const prop of PROPERTIES) {
    if (isInput && prop === "lineHeight") {
      if (computed.boxSizing === "border-box") {
        const height = parseInt(computed.height, 10);
        const outerHeight =
          parseInt(computed.paddingTop, 10) +
          parseInt(computed.paddingBottom, 10) +
          parseInt(computed.borderTopWidth, 10) +
          parseInt(computed.borderBottomWidth, 10);
        const targetHeight = outerHeight + parseInt(computed.lineHeight, 10);
        if (height > targetHeight) {
          style.lineHeight = `${height - outerHeight}px`;
        } else if (height === targetHeight) {
          style.lineHeight = computed.lineHeight;
        } else {
          style.lineHeight = "0";
        }
      } else {
        style.lineHeight = computed.height;
      }
    } else {
      const key = kebabCase(prop);
      style.setProperty(key, computed.getPropertyValue(key));
    }
  }

  const isFirefox =
    typeof navigator !== "undefined" && navigator.userAgent.includes("Firefox");
  if (isFirefox) {
    if (element.scrollHeight > parseInt(computed.height, 10)) style.overflowY = "scroll";
  } else {
    style.overflow = "hidden";
  }

  div.textContent = element.value.substring(0, position);
  if (isInput) {
    div.textContent = div.textContent.replace(/\s/g, "\u00a0");
  }

  const span = document.createElement("span");
  span.textContent = element.value.substring(position) || ".";
  div.appendChild(span);

  const coordinates: CaretCoord = {
    top: span.offsetTop + parseInt(computed.borderTopWidth, 10),
    left: span.offsetLeft + parseInt(computed.borderLeftWidth, 10),
    height: parseInt(computed.lineHeight, 10) || 16,
  };

  if (!debug) document.body.removeChild(div);

  return coordinates;
}

function isPointBeforeCaret(cy: number, cx: number, coord: CaretCoord): boolean {
  const { top, left, height } = coord;
  const h = Number.isFinite(height) && height > 0 ? height : 16;
  if (cy < top) return true;
  if (cy >= top + h) return false;
  return cx < left;
}

/**
 * Returns the insertion index for `(clientX, clientY)` in the textarea/input’s content
 * (respects scroll and wrapped lines).
 */
export function getTextControlCaretIndexFromClientPoint(
  element: HTMLTextAreaElement | HTMLInputElement,
  clientX: number,
  clientY: number,
): number {
  const rect = element.getBoundingClientRect();
  const computed = getComputedStyle(element);
  const borderLeft = parseInt(computed.borderLeftWidth, 10) || 0;
  const borderTop = parseInt(computed.borderTopWidth, 10) || 0;
  const paddingLeft = parseInt(computed.paddingLeft, 10) || 0;
  const paddingTop = parseInt(computed.paddingTop, 10) || 0;

  const cx =
    clientX - rect.left - borderLeft - paddingLeft + element.scrollLeft;
  const cy =
    clientY - rect.top - borderTop - paddingTop + element.scrollTop;

  const n = element.value.length;
  if (n === 0) return 0;

  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const coord = getCaretCoordinates(element, mid, computed);
    if (isPointBeforeCaret(cy, cx, coord)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
