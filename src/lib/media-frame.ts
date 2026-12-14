const SCALE_RE = /\bscale-(?:\[[^\]]+\]|\S+)/g

/** Keep aspect/rounded on the shell; put scale transforms on an inner clip layer so studio controls stay visible. */
export function splitMediaFrameClass(className: string) {
  const scale = className.match(SCALE_RE)?.join(" ") ?? ""
  const shell = className.replace(SCALE_RE, "").replace(/\s+/g, " ").trim()
  return { shell, scale }
}