# MeshCommander for macOS

Build a standalone macOS app for managing Intel AMT computers with [MeshCommander](https://github.com/Ylianst/MeshCommander). The app bundles NW.js, so you can launch it from Finder without installing Node.js on the target Mac or starting a separate web server.

| Component | Status |
| --- | --- |
| MeshCommander | 0.9.7, English desktop interface, pinned to [1cd156b](https://github.com/Ylianst/MeshCommander/commit/1cd156ba8740c624bfc458e45535e3da79cbc2bf) |
| NW.js | 0.121.0, verified against a pinned SHA-256 checksum |
| Apple Silicon | Built and tested on arm64 for startup and local data persistence |
| Intel Mac | x64 build path available, untested on Intel hardware |

> Intel has discontinued support for MeshCommander. This community wrapper builds an ad hoc signed app for local use. The app is not notarized by Apple.

## Quick start

You need macOS, Git, Node.js (tested with version 26), and Xcode Command Line Tools. The first build requires internet access to fetch the upstream source and the NW.js runtime.

```sh
git clone --recurse-submodules https://github.com/Dark-Existed/MeshCommander.git
cd MeshCommander
bash build.sh
open dist/MeshCommander.app
```

The build selects the runtime for the architecture reported by `uname -m`. To install the app for your account, drag `dist/MeshCommander.app` into `~/Applications/`. Rename one copy first if you want to keep an older app with the same name.

If you cloned without `--recurse-submodules`, run the following command from the repository root before building.

```sh
git submodule update --init --recursive
```

## Migrate from an older version

This build uses a separate `MeshCommanderMac` profile. The computer and certificate caches use a different storage format. Keep the old profile intact and transfer your computer list through the app.

1. In the old app, choose **File → Save Computers…** and save the list locally.
2. In the new app, choose **File → Load Computers…** and select the exported file.
3. Quit and reopen the new app. Confirm that your computers are still listed before removing the old app.

> The local cache provides only obfuscation. Avoid saving passwords. Keep device exports outside the repository or in the ignored `exports/` directory at its root. Custom filenames elsewhere may still be tracked by Git.

## Verify the build

The smoke test requires a graphical macOS session and an APFS volume that supports file cloning. Run these commands after building the app.

```sh
codesign --verify --deep --strict dist/MeshCommander.app
node smoke.mjs
```

The test launches a temporary copy, checks the native menu and Add Computer dialog, saves a test record, and restarts the app. A successful run prints `added` followed by `restored`, each with an empty `failures` array. The test removes its temporary profile afterward.

Live AMT connections, remote desktop (KVM), Serial over LAN (SOL), and IDE redirection (IDER) still require hardware testing.

## Project layout

| Path | Purpose |
| --- | --- |
| [upstream/](upstream) | Git submodule pinned to the upstream source revision |
| [prepare.mjs](prepare.mjs) | Builds the desktop interface from the upstream FullSite preset and adapts script loading and local storage for Node.js 26 |
| [build.sh](build.sh) | Downloads and verifies NW.js, copies the original MeshCommander 0.9.5 macOS icon from `assets/MeshCommander.icns`, sets bundle metadata, and signs the bundle |
| [smoke.mjs](smoke.mjs) | Tests startup and persistence with an isolated profile |
| `.cache/` and `dist/` | Local build cache and generated app, both ignored by Git |

## Update MeshCommander

Regular builds use the pinned submodule revision. To try a newer upstream revision, review the changes and run the build and smoke test.

```sh
git submodule update --remote upstream
git diff --submodule
bash build.sh
node smoke.mjs
```

Check that the upstream feature markers, script filenames, and storage APIs are still compatible. Once verified, commit the new submodule revision.

```sh
git add upstream
git commit -m "Update MeshCommander upstream"
```

To discard an unstaged submodule update, run `git submodule update --init` and rebuild with `bash build.sh`.

## Credits and licensing

MeshCommander source code and assets come from [Ylianst/MeshCommander](https://github.com/Ylianst/MeshCommander). See the [upstream license](https://github.com/Ylianst/MeshCommander/blob/1cd156ba8740c624bfc458e45535e3da79cbc2bf/LICENSE) for terms. [NW.js](https://nwjs.io/) provides the desktop runtime.
