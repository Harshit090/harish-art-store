export function closedPanel() {
  return {
    openId: "",
    rowKey: "",
    leavingId: "",
    dir: 1,
    mode: "idle",
    pendingId: "",
    pendingRow: "",
  }
}

export function pickProduct(panel, itemId, rowIds, calm) {
  const key = rowIds.join("|")
  if (panel.openId === itemId) {
    return calm ? closedPanel() : { ...panel, mode: "shut", pendingId: "", pendingRow: "" }
  }
  if (!panel.openId) {
    const open = { ...closedPanel(), openId: itemId, rowKey: key }
    return calm ? open : { ...open, mode: "rise" }
  }
  if (panel.rowKey === key) {
    const dir = rowIds.indexOf(itemId) >= rowIds.indexOf(panel.openId) ? 1 : -1
    if (calm) return { ...panel, openId: itemId, leavingId: "", mode: "idle" }
    return { ...panel, openId: itemId, leavingId: panel.openId, dir, mode: "slide" }
  }
  if (calm) return { ...closedPanel(), openId: itemId, rowKey: key }
  return { ...panel, mode: "shut", pendingId: itemId, pendingRow: key }
}

export function afterClose(panel) {
  if (!panel.pendingId) return closedPanel()
  return {
    ...closedPanel(),
    openId: panel.pendingId,
    rowKey: panel.pendingRow,
    mode: "rise",
  }
}
