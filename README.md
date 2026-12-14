# MeshCommander for macOS

使用 NW.js 0.121.0 封装 [MeshCommander](https://github.com/Ylianst/MeshCommander) 桌面版。Intel 已停止支持该项目。上游源码和许可证位于 Git 子模块 `upstream/`。

## 使用

双击 `dist/MeshCommander.app`。可把它拖到个人的 `~/Applications` 目录。保留旧版时，请避免覆盖已有同名应用。

应用使用独立的 MeshCommanderMac 配置。需要旧列表时，先在旧版用 File 菜单保存电脑列表，再从新版 File 菜单加载。不要直接复制旧版配置目录。新版使用显式密钥和 IV 适配 Node 26，电脑和证书缓存格式与旧版不同。上游本地缓存仅做混淆，建议不要保存密码。

## 从源码构建

需要 macOS、Git、Node.js（本机使用 26）和 Xcode Command Line Tools。首次构建下载对应 CPU 的官方 NW.js 压缩包并验证 SHA-256。运行生成的应用无需单独安装 Node.js。

```sh
git submodule update --init --recursive
bash build.sh
node smoke.mjs
open dist/MeshCommander.app
```

构建脚本读取上游 NodeWebkit-Commander.wcc 的 FullSite 选项，从 index.html 生成英文桌面版。版本号取自页面。打包时将脚本函数表放在主页面作用域中初始化。构建缓存和旧产物位于 .cache/，可在构建结束后清理。应用只做本机临时签名，未公证。

测试需要图形会话和支持克隆复制的 APFS 卷。测试在临时副本中检查原生菜单、添加对话框、保存并重新启动，结束后清理临时配置。测试不验证真实 AMT 设备连接、KVM、SOL 或介质重定向。

## 更新上游

```sh
git submodule update --remote upstream
git diff --submodule
bash build.sh
node smoke.mjs
git add upstream
git commit -m "Update MeshCommander upstream"
```

更新时核对上游预处理标记、脚本文件名和本地存储接口。恢复到仓库记录的上游版本可运行 `git submodule update --init`。
