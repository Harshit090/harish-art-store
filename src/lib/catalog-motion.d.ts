export type PanelMode = "idle" | "slide" | "shut" | "rise"

export type Panel = {
  openId: string
  rowKey: string
  leavingId: string
  dir: 1 | -1
  mode: PanelMode
  pendingId: string
  pendingRow: string
}

export function closedPanel(): Panel

export function pickProduct(panel: Panel, itemId: string, rowIds: string[], calm: boolean): Panel

export function afterClose(panel: Panel): Panel
