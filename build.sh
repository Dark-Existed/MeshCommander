#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
case $(uname -m) in
  arm64) arch=arm64; hash=ccfabdfba412a2fc5560af552d989d97ca95f63fecf781f80c2947eb22d92d0b ;;
  x86_64) arch=x64; hash=2603757f2831fa4614aba0c878560dcbc80039680ebc469c338330995093cb4a ;;
  *) exit 1 ;;
esac
runtime=nwjs-v0.121.0-osx-$arch
zip=.cache/$runtime.zip
mkdir -p .cache dist
if ! echo "$hash  $zip" | shasum -a 256 -c - 2>/dev/null; then
  curl -fSL --retry 2 "https://dl.nwjs.io/v0.121.0/$runtime.zip" -o "$zip"
  echo "$hash  $zip" | shasum -a 256 -c -
fi
stage=$(mktemp -d .cache/build.XXXXXXXX)
unzip -q "$zip" -d "$stage"
app=$stage/$runtime/nwjs.app
res=$app/Contents/Resources
plist=$app/Contents/Info.plist
version=$(node prepare.mjs "$res/app.nw")
plutil -replace CFBundleIdentifier -string local.meshcommander.mac "$plist"
for key in CFBundleName CFBundleDisplayName; do
  plutil -replace "$key" -string MeshCommander "$plist"
done
for key in CFBundleShortVersionString CFBundleVersion; do
  plutil -replace "$key" -string "$version" "$plist"
done
plutil -remove CFBundleURLTypes "$plist"
plutil -insert NSLocalNetworkUsageDescription -string 'MeshCommander connects to Intel AMT computers on your local network.' "$plist"
icons=$stage/app.iconset
mkdir "$icons"
for n in 16 32 128 256 512; do
  sips -z "$n" "$n" upstream/mesh256.png --out "$icons/icon_${n}x$n.png" >/dev/null
  sips -z "$((2*n))" "$((2*n))" upstream/mesh256.png --out "$icons/icon_${n}x$n@2x.png" >/dev/null
done
iconutil -c icns "$icons" -o "$res/app.icns"
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict "$app"
if [[ -d dist/MeshCommander.app ]]; then mv dist/MeshCommander.app "$stage/previous.app"; fi
mv "$app" dist/MeshCommander.app
echo "Built MeshCommander $version ($arch)"
