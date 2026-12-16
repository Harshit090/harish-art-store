import { spawn } from "node:child_process"
import path from "node:path"
import { root } from "./lib.mjs"

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit", env: process.env })
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} ${args.join(" ")} exited ${code}`))))
  })
}

const node = process.execPath
const scripts = path.join(root, "scripts/tracking")
await run("npm", ["run", "build"])
await run("npx", ["tsc", "--noEmit", "--pretty", "false"])
await run("npm", ["test"])
await run(node, [path.join(scripts, "check.mjs")])
await run(node, [path.join(scripts, "verify-desktop.mjs")])
await run(node, [path.join(scripts, "verify-mobile.mjs")])
console.log("verify:all passed")
