export type LcarsState = 'normal' | 'caution' | 'alert';
export function enhance(root?: ParentNode, options?: { words?: Record<LcarsState, string> }): void;
