import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";

import type { ServerInstallation } from "@d4research/contracts";
import * as HostProcess from "@d4research/shared/HostProcess";
import { isCommandAvailable } from "@d4research/shared/shell";

import packageJson from "../../package.json" with { type: "json" };

export type CliRunner = "npx" | "pnpm dlx" | "bunx";

<<<<<<< a40d32fdc0
/**
 * How the CLI was launched, judged by where its entry script lives. Each
 * package runner executes out of a distinctive cache/temp layout:
 *
 *   npx      ~/.npm/_npx/<hash>/node_modules/...
 *   pnpm dlx ~/.cache/pnpm/dlx/..., $PNPM_HOME/.pnpm/dlx/...,
 *            or %LOCALAPPDATA%/pnpm-cache/dlx/... on Windows
 *   bunx     ~/.bun/install/cache/... or $TMPDIR/bunx-<uid>-<spec>/...
 *
 * Global installs and repo checkouts match none of these and return null.
 * Detection is best-effort; callers must fail closed to a plain `d4research` command.
 */
=======
/** Detection is best-effort; callers must fail closed to a plain `t3` command. */
>>>>>>> 0bf265e2ba
function detectCliRunner(entryPath: string): CliRunner | null {
  const path = entryPath.replaceAll("\\", "/");
  if (path.includes("/_npx/")) {
    return "npx";
  }
  if (
    path.includes("/pnpm/dlx/") ||
    path.includes("/.pnpm/dlx/") ||
    path.includes("/pnpm-cache/dlx/")
  ) {
    return "pnpm dlx";
  }
  if (path.includes("/.bun/install/cache/") || path.includes("/bunx-")) {
    return "bunx";
  }
  return null;
}

const InstallManifest = Schema.Struct({
  name: Schema.String,
  version: Schema.String,
<<<<<<< a40d32fdc0
  bin: Schema.optionalKey(Schema.Struct({ d4research: Schema.String })),
  optionalDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
=======
  bin: Schema.optionalKey(Schema.Struct({ t3: Schema.String })),
>>>>>>> 0bf265e2ba
});
const decodeInstallManifest = Schema.decodeUnknownEffect(Schema.fromJsonString(InstallManifest));

/**
 * The script this CLI was started through: the `t3` npm launcher that
 * downloaded and ran this executable (it names itself in
 * `T3CODE_NPM_LAUNCHER_PATH`), or the Node entry script of a build run from
 * source. A standalone executable has none and reports its own path.
 *
 * The variable is inherited by everything the server spawns, so a launcher
 * counts only when its package is this exact version: a different `t3` run
 * from an agent's shell must not claim to be the npm install.
 */
const resolveEntryPath = Effect.gen(function* () {
  const npmLauncher = (yield* HostProcess.Environment).T3CODE_NPM_LAUNCHER_PATH?.trim();
  if (npmLauncher) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const manifest = yield* fs
      .readFileString(path.join(path.dirname(npmLauncher), "../package.json"))
      .pipe(Effect.flatMap(decodeInstallManifest), Effect.option);
    if (
      Option.isSome(manifest) &&
      manifest.value.name === "t3" &&
      manifest.value.version === packageJson.version
    ) {
      return npmLauncher;
    }
  }
  if (yield* HostProcess.IsExecutable) return yield* HostProcess.ExecutablePath;
  return (yield* HostProcess.Arguments)[1] ?? "";
});

export const resolveServerInstallation = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const platform = yield* HostProcess.Platform;
<<<<<<< a40d32fdc0
  const entry = yield* fs.realPath(executable ? executablePath : (args[1] ?? ""));
  const match =
    /^(.*)\/lib\/node_modules\/d4research\/(?:dist\/bin\.mjs|bin\/d4research\.js|node_modules\/@d4research\/d4research-[^/]+\/d4research)$/.exec(
      entry,
    );
=======
  const entry = yield* fs.realPath(yield* resolveEntryPath);
  const match = /^(.*)\/lib\/node_modules\/t3\/(?:dist\/bin\.mjs|bin\/t3\.mjs)$/.exec(entry);
>>>>>>> 0bf265e2ba
  if (!match) {
    const runner = detectCliRunner(entry);
    return runner === null
      ? null
      : ({ kind: runner === "pnpm dlx" ? "pnpm-dlx" : runner } satisfies ServerInstallation);
  }
  if (platform === "win32") return null;
  const prefix = match[1] || "/";
  if (
    prefix.includes("/node_modules/") ||
    /\/(?:Cellar|Caskroom)\//i.test(prefix) ||
    /\/mise\/installs\/(?!node\/)[^/]+\//.test(prefix)
  )
    return null;

  const packageRoot = path.join(prefix, "lib/node_modules/d4research");
  const manifest = yield* fs
    .readFileString(path.join(packageRoot, "package.json"))
    .pipe(Effect.flatMap(decodeInstallManifest));
<<<<<<< a40d32fdc0
  if (manifest.name !== "d4research" || !manifest.bin) return null;
  const bin = yield* fs.realPath(path.join(packageRoot, manifest.bin.d4research));
  const globalBin = yield* fs.realPath(path.join(prefix, "bin/d4research"));
  if (globalBin !== bin) return null;
  if (executable) {
    const nativeManifest = yield* fs
      .readFileString(path.join(path.dirname(entry), "package.json"))
      .pipe(Effect.flatMap(decodeInstallManifest));
    if (
      manifest.bin.d4research !== "./bin/d4research.js" ||
      manifest.optionalDependencies?.[nativeManifest.name] !== nativeManifest.version ||
      nativeManifest.version !== manifest.version
    )
      return null;
  } else if (bin !== entry) {
    return null;
  }
=======
  if (manifest.name !== "t3" || !manifest.bin) return null;
  const bin = yield* fs.realPath(path.join(packageRoot, manifest.bin.t3));
  const globalBin = yield* fs.realPath(path.join(prefix, "bin/t3"));
  if (globalBin !== bin || bin !== entry) return null;
>>>>>>> 0bf265e2ba
  return { kind: "npm-global", prefix } satisfies ServerInstallation;
}).pipe(Effect.orElseSucceed(() => null));

/**
<<<<<<< a40d32fdc0
 * The `d4research` package spec to suggest. The literal spec the user typed (e.g.
 * `d4research@nightly`) is resolved away before our process starts, so re-derive it
 * from the running version: nightly builds re-suggest the nightly channel,
 * anything else suggests the bare package.
=======
 * The literal spec the user typed (e.g. `d4research@nightly`) is resolved away before
 * our process starts, so re-derive it from the running version: nightly builds
 * re-suggest the nightly channel, anything else suggests the bare package.
>>>>>>> 0bf265e2ba
 */
export function suggestedPackageSpec(version: string): string {
  const channel = /^[^-+]+-(nightly|preview)\./.exec(version)?.[1];
<<<<<<< a40d32fdc0
  return channel === undefined ? "d4research" : `d4research@${channel}`;
}

/**
 * Render a `d4research <subcommand>` suggestion that matches how this process was
 * launched, so copy/pasting it actually works: `npx d4research pair` suggests
 * `npx d4research serve`, a global install suggests `d4research serve`, and a nightly build
 * keeps the `@nightly` tag.
 */
=======
  return channel === undefined ? "t3" : `d4research@${channel}`;
}

>>>>>>> 0bf265e2ba
export function formatCliCommand(input: {
  readonly subcommand: string;
  readonly entryPath: string;
  readonly version: string;
}): string {
  const runner = detectCliRunner(input.entryPath);
  if (runner === null) {
    return `d4research ${input.subcommand}`;
  }
  return `${runner} ${suggestedPackageSpec(input.version)} ${input.subcommand}`;
}

export const resolveCliCommand = (subcommand: string) =>
  Effect.map(resolveEntryPath, (entryPath) =>
    formatCliCommand({ subcommand, entryPath, version: packageJson.version }),
  );

const shellWord = (value: string) =>
  /^[\w@%+=:,./-]+$/.test(value) ? value : `'${value.replaceAll("'", `'"'"'`)}'`;

/**
<<<<<<< a40d32fdc0
 * The launcher a person can type to run this install when `d4research` is not on
 * PATH: the desktop app's `d4research` shim, which the app and the shim itself name in
=======
 * Quotes `value` for PowerShell, the default Windows terminal. Always quoted,
 * so a path reads the same whether or not it holds a space. Inside double
 * quotes `"` and its typographic forms (which also end the string) double,
 * and `$` and the backtick are escaped so nothing expands.
 */
const powershellWord = (value: string) =>
  `"${value
    .replaceAll("`", "``")
    .replaceAll("$", "`$")
    .replace(/["\u201C\u201D\u201E]/g, "$&$&")}"`;

/** Quotes a word for the host's shell: POSIX, or PowerShell on Windows. */
const hostShellWord = (platform: NodeJS.Platform, value: string) =>
  platform === "win32" ? powershellWord(value) : shellWord(value);

/**
 * The launcher a person can type to run this install when `t3` is not on
 * PATH: the desktop app's `t3` shim, which the app and the shim itself name in
>>>>>>> 0bf265e2ba
 * `T3CODE_CLI_PATH`, or a standalone binary's own path. Script installs (a
 * repo checkout) have no single launcher and keep plain `d4research`.
 */
const resolveInstallLauncher = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const shim = (yield* HostProcess.Environment).T3CODE_CLI_PATH?.trim();
  if (shim && (yield* fs.exists(shim).pipe(Effect.orElseSucceed(() => false)))) {
    return Option.some(shim);
  }
  return (yield* HostProcess.IsExecutable)
    ? Option.some(yield* HostProcess.ExecutablePath)
    : Option.none<string>();
});

/**
<<<<<<< a40d32fdc0
 * `d4research <subcommand>` for a person to run on this host: `d4research` when it is on PATH,
 * the package runner this process came from, or else the absolute path of the
 * launcher for this install, such as the one the desktop app installs.
=======
 * `t3 <subcommand> <args>` for a person to run on this host: `t3` when it is
 * on PATH, the package runner this process came from, or else the absolute
 * path of the launcher for this install, such as the one the desktop app
 * installs. `args` are quoted for the host's shell: POSIX, or PowerShell on
 * Windows.
>>>>>>> 0bf265e2ba
 */
export const resolveHostCliCommand = (subcommand: string, args: ReadonlyArray<string> = []) =>
  Effect.gen(function* () {
    const platform = yield* HostProcess.Platform;
    const withArgs = (prefix: string) =>
      [prefix, ...args.map((arg) => hostShellWord(platform, arg))].join(" ");
    const command = yield* resolveCliCommand(subcommand);
<<<<<<< a40d32fdc0
    if (command !== `d4research ${subcommand}`) return { command, launcher: false };
    if (yield* isCommandAvailable("d4research")) return { command, launcher: false };
=======
    if (command !== `t3 ${subcommand}`) return { command: withArgs(command), launcher: false };
    if (yield* isCommandAvailable("t3")) return { command: withArgs(command), launcher: false };
>>>>>>> 0bf265e2ba
    const launcher = yield* resolveInstallLauncher;
    if (Option.isNone(launcher)) return { command: withArgs(command), launcher: false };
    // PowerShell runs a quoted path only through the call operator.
    const quoted = hostShellWord(platform, launcher.value);
    const call = platform === "win32" ? `& ${quoted}` : quoted;
    return { command: withArgs(`${call} ${subcommand}`), launcher: true };
  });

/**
<<<<<<< a40d32fdc0
 * `d4research <subcommand>` as root, for setup a person runs once on the host. `sudo`
 * resets PATH on most distributions, which drops a user-installed Node (nvm,
 * fnm, a tarball) and with it `npx` or a global `d4research`, so the command carries
 * PATH through unless Node is on root's PATH too. An absolute launcher needs
 * neither.
=======
 * `sudo` resets PATH on most distributions, which drops a user-installed Node
 * (nvm, fnm, a tarball) and with it `npx` or a global `t3`, so the command
 * carries PATH through unless Node is on root's PATH too. An absolute launcher
 * needs neither.
>>>>>>> 0bf265e2ba
 */
export const resolveRootCliCommand = (subcommand: string) =>
  Effect.gen(function* () {
    const { command, launcher } = yield* resolveHostCliCommand(subcommand);
    if (launcher) return `sudo ${command}`;
    const executablePath = yield* HostProcess.ExecutablePath;
    const systemNode = ROOT_PATH_DIRECTORIES.some((directory) =>
      executablePath.startsWith(`${directory}/`),
    );
    return systemNode ? `sudo ${command}` : `sudo env "PATH=$PATH" ${command}`;
  });

const ROOT_PATH_DIRECTORIES = [
  "/usr/local/sbin",
  "/usr/local/bin",
  "/usr/sbin",
  "/usr/bin",
  "/sbin",
  "/bin",
];
