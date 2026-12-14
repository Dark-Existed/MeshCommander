# MeshCommander for macOS

将 [MeshCommander](https://github.com/Ylianst/MeshCommander) 打包成可直接在 macOS 上运行的 Intel AMT 管理应用。应用内置 NW.js，构建完成后可从 Finder 启动，无需另外安装 Node.js 或启动本地 Web 服务。

| 组件 | 当前状态 |
| --- | --- |
| MeshCommander | 0.9.7，英文桌面界面，固定至 [上游提交 1cd156b](https://github.com/Ylianst/MeshCommander/commit/1cd156ba8740c624bfc458e45535e3da79cbc2bf) |
| NW.js | 0.121.0，下载后校验 SHA-256 |
| Apple Silicon | 已在 arm64 Mac 上构建并通过启动和数据持久化测试 |
| Intel Mac | 提供 x64 构建路径，尚未实机验证 |

> 这是社区维护的 macOS 封装。Intel 已停止支持 MeshCommander。当前仓库提供构建源码，生成的应用使用本机临时签名，未经 Apple 公证。

## 快速开始

在 Mac 上准备好 Git、Node.js（已使用 26 测试）和 Xcode Command Line Tools。首次构建需要联网下载上游源码和 NW.js。

```sh
git clone --recurse-submodules https://github.com/Dark-Existed/MeshCommander.git
cd MeshCommander
bash build.sh
open dist/MeshCommander.app
```

构建脚本会根据当前架构选择 NW.js。要从「应用程序」启动，可将 `dist/MeshCommander.app` 拖到 `~/Applications/`。如果已安装同名旧版，先给其中一个应用改名，避免覆盖。

如果克隆时遗漏了子模块，请在项目根目录运行以下命令后重新构建。

```sh
git submodule update --init --recursive
```

## 从旧版迁移

新版使用独立的 `MeshCommanderMac` 配置目录。电脑列表和证书缓存的存储格式有变化，请保留旧版配置，使用应用菜单迁移列表。

1. 在旧版中选择 **File → Save Computers…**，将列表导出到本地文件。
2. 在新版中选择 **File → Load Computers…**，选择刚导出的文件。
3. 退出并重新打开新版，确认电脑列表已保存，再决定是否移除旧版。

> 本地缓存仅提供混淆保护。建议不要保存密码，也不要将导出的电脑列表提交到 Git。

## 验证构建

在有图形桌面会话且项目位于支持克隆复制的 APFS 卷上时，构建后可运行以下测试。

```sh
codesign --verify --deep --strict dist/MeshCommander.app
node smoke.mjs
```

测试会启动应用的临时副本，检查原生菜单和添加电脑对话框，保存一条测试记录，再重启验证。依次看到 `added` 和 `restored` 且两次 `failures` 均为空即表示通过。测试结束后自动清理临时配置。

测试范围不包括真实 AMT 设备连接、远程桌面（KVM）、串口重定向（SOL）或介质重定向（IDER）。

## 维护与更新

| 路径 | 用途 |
| --- | --- |
| [upstream/](upstream) | Git 子模块，锁定上游源码版本 |
| [prepare.mjs](prepare.mjs) | 读取上游 FullSite 桌面配置，从 index.html 生成界面，适配脚本加载顺序和 Node.js 存储接口 |
| [build.sh](build.sh) | 下载并校验 NW.js，生成应用图标、配置和本地签名 |
| [smoke.mjs](smoke.mjs) | 在独立配置中执行启动与持久化测试 |
| `.cache/` 和 `dist/` | 本地构建缓存与应用产物，均由 Git 忽略 |

### 同步上游

日常构建使用仓库锁定的提交。需要升级时，先查看上游变更，再构建并测试。

```sh
git submodule update --remote upstream
git diff --submodule
bash build.sh
node smoke.mjs
```

确认预处理标记、脚本文件名和本地存储接口仍然兼容后，提交新的子模块指针。

```sh
git add upstream
git commit -m "Update MeshCommander upstream"
```

若尚未暂存更新，可用 `git submodule update --init` 恢复锁定版本，再运行 `bash build.sh` 重新生成应用。

## 上游项目与许可

MeshCommander 源码及相关资源由 [Ylianst/MeshCommander](https://github.com/Ylianst/MeshCommander) 提供，详见[上游许可证](https://github.com/Ylianst/MeshCommander/blob/1cd156ba8740c624bfc458e45535e3da79cbc2bf/LICENSE)。桌面运行时来自 [NW.js](https://nwjs.io/)。
