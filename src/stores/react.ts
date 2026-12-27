/**
 * React adapter for the framework-agnostic stores in this directory.
 *
 * Core store modules (`playlist-editor-store`, `sidebar-store`,
 * `global-store`) contain no renderer imports and can be reused from any
 * framework or plain TypeScript. The renderer binding lives here:
 * `useSelector` subscribes a component to a selected slice of a store or
 * derived atom and re-renders it only when that slice changes
 * (default equality is `Object.is`; pass `{ compare }` for more).
 */
export { useSelector } from "@tanstack/react-store";
export type { UseSelectorOptions } from "@tanstack/react-store";
export { shallow } from "@tanstack/store";
