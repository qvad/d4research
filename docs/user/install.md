# Install and First Run

d4research `v0.2.0` is currently a source distribution. The upstream `npx t3`, T3 Code desktop
downloads, and mobile-store apps install T3 Code, not d4research.

## Requirements

- Git access to `dimaggi-ai/d4research`
- Node.js `^22.16 || ^23.11 || >=24.10`
- At least one supported provider CLI installed and authenticated on the server machine

## Start d4research

```bash
git clone git@github.com:dimaggi-ai/d4research.git
cd d4research
./scripts/setup.sh
vp run dev
```

The setup script verifies Node, installs Vite+ and dependencies, and reports the provider CLIs it
can find. It is safe to run again. Use `./scripts/setup.sh --check` for a read-only diagnosis.

The development runner prints its actual ports and a one-time pairing URL, for example:

```text
pairingUrl: http://localhost:5733/pair#token=XXXXXXXXXXXX
```

Open the complete URL, including the token. The bare origin cannot pair the browser. Port `5733`
is only the usual development default and shifts when occupied.

<<<<<<< a40d32fdc0
## Five-Minute Readiness Check
=======
| Task                                             | Command                                                                 |
| ------------------------------------------------ | ----------------------------------------------------------------------- |
| Start the server and open the web app            | `t3`                                                                    |
| Start the server without a browser               | `t3 serve`                                                              |
| Keep it running in the background (macOS, Linux) | `t3 service install` ([details](./background-service.md))               |
| Move to the newest release                       | `t3 update`                                                             |
| Reclaim database space                           | `t3 doctor` ([details](./background-service.md#reclaim-database-space)) |
| Remove it again                                  | `t3 uninstall`                                                          |
>>>>>>> 0bf265e2ba

1. Open **Settings → Providers**. Choose an enabled provider whose status says it can start and
   whose model list contains the model you intend to use. Follow the remediation shown beside a
   provider that is installed but not authenticated, reachable, or model-ready.
2. Add the cloned d4research directory as a project and open a new thread.
3. Open **Settings → Connections**. Keep the built-in local shared-memory backend enabled for
   provider handoffs and large-document storage.
4. Open the composer's **Workflows** menu. It contains Chat/Plan, named Dev pipelines, named
   Research scenarios, and the shared target policy.
5. Run the [starter research scenario](./starter-research.md), then export the result from the
   thread header on web or desktop.

## Provider Commands

<<<<<<< a40d32fdc0
Provider CLIs run on the machine hosting the d4research server. A browser or phone connected to
that server does not supply provider credentials.
=======
To try T3 Code once without installing it, run `npx d4research@latest` instead (needs
Node.js for `npx`).
>>>>>>> 0bf265e2ba

| Provider   | Default binary | Typical authentication command |
| ---------- | -------------- | ------------------------------ |
| Codex      | `codex`        | `codex login`                  |
| Claude     | `claude`       | `claude auth login`            |
| Cursor     | `cursor-agent` | `agent login`                  |
| Grok Build | `grok`         | `grok login`                   |
| OpenCode   | `opencode`     | `opencode auth login`          |
| Junie      | `junie`        | Run `junie` and sign in        |
| Muse       | `muse`         | `muse login`                   |
| Agy        | `agy`          | Follow the CLI's login flow    |

If a CLI is outside the server process's `PATH`, set its absolute **Binary path** on the provider
instance in Settings. A binary being present is not enough: d4research separately reports
authentication, reachability, and model readiness where the provider exposes them.
Muse cannot verify login during its status check; a signed-out instance fails when sending a message.

<<<<<<< a40d32fdc0
d4research warns when a provider version has known compatibility problems with your
=======
```bash
git clone https://github.com/pingdotgg/t3code
cd t3code && vp i && vp run build:desktop
node apps/server/dist/bin.mjs
```

`t3 update` and the background service do not apply to a server run this way;
update it with `git pull` and a rebuild.

## Desktop app

Download a release from [GitHub Releases](https://github.com/pingdotgg/t3code/releases),
or use a package manager:

| Platform           | Install                            |
| ------------------ | ---------------------------------- |
| Windows            | `winget install T3Tools.T3Code`    |
| macOS              | `brew install --cask t3-code`      |
| Debian, Ubuntu     | `sudo apt install ./T3-Code-*.deb` |
| Arch Linux         | `yay -S t3code-bin`                |
| Arch Linux nightly | `yay -S t3code-nightly-bin`        |

The `.deb` updates itself like the other desktop builds. It asks for your
password to install each update. If your desktop has no password prompt, the
update fails. Download the new `.deb` and install it the same way.

### The `t3` command

The desktop app includes the `t3` command-line tool. To run it from any
terminal, open **Settings → General → About** and choose **Install** next to
**t3 command**. On macOS and Linux it adds a `t3` link to a folder on your
`PATH`; on Windows it adds the app's command folder to your `PATH`. Open a new
terminal afterwards. **Remove** takes it off again. If you already have `t3`
from npm, it stays as it is.

### Windows Subsystem for Linux

Choose a WSL distro in **Settings → Connections** to run agents and projects
there. Install the provider CLIs inside that distro. T3 Code installs its own
server runtime there automatically; the first launch after an app update can
take longer.

### Open a project from a terminal

With the desktop app already running on the same machine:

```bash
t3 app
```

This opens a new thread for the current directory, adding the project if needed.
Pass a path, such as `t3 app ../my-project`, to open another directory. It requires
the desktop app, so a standalone server or an SSH session is not enough. If the
command cannot reach the app, start or update the desktop app and try again.

## Mobile app

Install T3 Code from the
[App Store](https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824) or
[Google Play](https://play.google.com/store/apps/details?id=ai.dimaggi.d4research).
The phone connects to a server on another machine. Follow
[remote access](./remote-access.md) to link it through T3 Connect or a pairing URL.

Store links and QR codes are also available in **Settings → General → Mobile app**
on web and desktop. The store apps work with both stable and Nightly servers. Test builds are optional:

- **iPhone and iPad:** TestFlight is invite-only.
- **Android:** download an APK from the
  [Android beta releases](https://github.com/pingdotgg/t3code/releases?q=android-beta-).

If the app crashes during launch, open Settings → Diagnostics on the next launch
that succeeds. It lists startup crashes from the last 7 days with the error and
component stack that store crash reports leave out. Copy the report and paste it
into a GitHub issue. Error messages can quote values from the app, so read it over
before sharing.

## Providers

Open **Settings → Providers** in the web or desktop app, select the environment,
and enable the provider you want. Installation, login, and configuration belong
to that environment's machine, even when you connect from a phone or another
computer.

| Provider    | Install and authenticate                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Codex       | [Connect with ChatGPT](./providers-codex.md#connect-with-chatgpt), or install [Codex CLI](https://developers.openai.com/codex/cli) and run `codex login`. |
| Claude      | Install [Claude Code](https://claude.com/product/claude-code), then run `claude auth login`.                                                              |
| Cursor      | Install [Cursor CLI](https://cursor.com/cli), then run `agent login`.                                                                                     |
| Grok Build  | Install [Grok Build CLI](https://x.ai/cli), then run `grok login`.                                                                                        |
| OpenCode    | Install [OpenCode](https://opencode.ai), then run `opencode auth login`.                                                                                  |
| Antigravity | Install and sign in with Google from T3 Code's provider settings.                                                                                         |
| Pi          | Install [Pi](./providers-pi.md#set-up-pi) with Node.js 22.19 or newer, then run `pi` and `/login`.                                                        |
| Muse Code   | Install [Muse Code](https://dev.meta.ai/docs/muse-code) on the server, run `muse login`, then enable it in Settings → Providers.                          |

Provider CLIs must be on the server's `PATH`. If T3 Code cannot find one, set its
**Binary path** in provider settings, especially when using a version manager.
Cursor's executable is `cursor-agent`, although its login command is
`agent login`. Codex connected through ChatGPT and Antigravity can use their
managed runtimes without a `PATH` entry.

T3 Code warns when a provider version has known compatibility problems with your
>>>>>>> 0bf265e2ba
release. Check **Settings → Providers** on that environment for the recommended
version or range. When its package manager supports installing a specific version,
you can install the recommendation there. Otherwise use the provider's installer
on the environment's machine. An unlisted version is unverified.

When a provider CLI is behind its latest release, its provider card shows the
available version. **Update now** runs the installer that owns the CLI
(Homebrew, or a global npm, pnpm, Yarn, Bun, Volta, or Vite+ install), or the
CLI's own update command when d4research cannot tell. Update a CLI installed with
mise through mise. Cursor and Antigravity update with d4research. Homebrew installs
compare against the version Homebrew offers, which can trail the npm release by
a few hours.

Add another provider instance for a separate account or configuration. Each
instance can have its own environment variables, such as API keys or a custom
base URL. Mark secret values as sensitive; after saving, d4research does not display
their original values.

For provider-specific setup and accounts, see [Codex](./providers-codex.md),
[Claude](./providers-claude.md), [OpenCode](./providers-opencode.md),
[Antigravity](./providers-antigravity.md), [Pi](./providers-pi.md), and
[Muse Code](./providers-muse.md).

## Target Selection Is Literal

The Workflows policy never guesses that another model is equivalent to the target authored in a
pipeline:

- **Exact targets only** stops the step if the requested target is unavailable.
- **Use labeled fallback** may use only a `FALLBACK directive: !provider:model` written into that
  scenario.

The run records both requested and resolved targets. If an authored Codex fallback runs because
Opus is unavailable, the result says Codex ran; it never claims Opus ran.

## Local Data

The built-in Memo database lives at `memory.sqlite` inside the environment's d4research state
directory. Linked-worktree development uses the repository-local `.t3/userdata` state unless an explicit
home directory is provided; a production server uses the `userdata` directory under its configured
T3 home. Choosing the external `memo-rest` backend sends Memo records to the configured REST
service instead of the built-in database.

See [Troubleshooting](./troubleshooting.md) before deleting or replacing local state.

## Updating a Source Checkout

Stop or finish active agent work, then:

```bash
git pull --ff-only
vp i
vp run dev
```

Maintainers of an existing local systemd/Caddy deployment use `scripts/deploy-local.sh`; it is a
deployment updater, not a clean-machine installer.

## What Is Supported Today

- Web from the source runner is the primary first-run path.
- Desktop can be built from source and wraps the web client, but no signed d4research installers
  are published yet.
- Mobile can connect to a compatible d4research server, but a d4research-branded store build is not
  part of the current source distribution.
- Remote browsers connect to the server environment; provider CLIs, projects, Memo, and credentials
  remain on that server.

Continue with [Product Concepts](./concepts.md), [Research Workflows](./research-workflows.md), and
[Remote Access](./remote-access.md).
