# 阿里云余额 · Alibaba Cloud balance（DSH + DSH Go）

**不用再打开阿里云控制台，在 DeepSeek Harness 里就能看到你的阿里云 API 余额：代金券还剩多少、充值的现金还有多少，一眼看清。**

[![GitHub release](https://img.shields.io/github/v/release/bgsxyd0813-sudo/dsh-aliyun-billing)](https://github.com/bgsxyd0813-sudo/dsh-aliyun-billing/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

同时适配桌面 DeepSeek Harness 和第三方手机客户端 **DSH Go**（`ccch1mneyyy/dsh-go`），查看阿里云费用与成本账户的：

- **代金券余额**：所有当前可用代金券的剩余金额之和，并列出每张券的面额、剩余比例、到期日和适用范围。
- **充值余额**：`QueryAccountBalance` 返回的现金余额（`AvailableCashAmount`），即账户中可用于抵扣账单的现金。
- **合计可用（估算）**：充值余额 + 可用代金券余额。仅用于速览，实际可抵扣范围以阿里云结算为准。

页面底部还列出阿里云官方 `AvailableAmount`（可用额度）和 `CreditAmount`（信控额度），不把它们混入代金券余额。点击「刷新余额」会重新请求阿里云；普通打开页面时 Host 会合并 30 秒内的重复请求。数据不会保存到磁盘，也不记录历史。

## 数据来源与权限

通过阿里云 BSS OpenAPI `2017-12-14` 的只读接口 `QueryAccountBalance` 和 `QueryCashCoupons` 获取。Host 使用 RAM 用户 `dsh-billing-viewer` 的专用 AccessKey 计算阿里云 RPC 签名；它只被授予系统策略 `AliyunBSSReadOnlyAccess`（只读访问费用与成本），没有控制台登录能力。

AccessKey 不以明文写入配置或插件代码，保存在 DSH 的本机凭据文件中，引用名为 `ALIYUN_BILLING_ACCESS_KEY_ID` 与 `ALIYUN_BILLING_ACCESS_KEY_SECRET`。凭据只在 DSH Host 内解析，不会发送给页面、手机视图数据或第三方。桌面浏览器只请求本机 DSH 的已认证路由 `GET /aliyun-billing/summary`；DSH Go 的原生数据只包含格式化后的余额，不含密钥。

## 使用

1. 在左侧栏打开「阿里云余额」。
2. 首次打开自动读取，也可点击右上角「刷新余额」。
3. 若出现权限或网络错误，请确认只读 AccessKey 仍有效、已绑定 `AliyunBSSReadOnlyAccess`，以及本机能访问 `business.aliyuncs.com`。

## 手机 DSH Go 原生界面

同一份插件同时包含桌面网页界面和 DSH Go 原生适配，互不影响：桌面继续使用 `main` + `sidebar.panellist` 的「阿里云余额」整页；DSH Go 不执行桌面网页代码，而是通过 `package.json` 的 `dshGo` 清单与 Host 半侧的 `ctx.dshGo` 声明原生界面。

- **输入框上方状态条**：例如「代金券 ¥283.07·充值 ¥1」。点按直接打开本插件的原生面板。每次生成回复时状态条会让位；加载中、未配置、刷新失败也有简短提示。
- **原生面板 `aliyun-balance`**：以弹层打开，显示代金券余额、充值余额、代金券剩余比例进度条、合计可用估算、每张代金券的明细、官方可用额度和信控额度。底部有「刷新余额」和「复制摘要」两个按钮；打开面板时自动查询，之后每 5 分钟自动刷新一次，只有面板或状态条订阅存在时才计时。
- **入口**：点状态条；或 DSH Go 的「全部功能」/插件详情中的「阿里云余额」（面板声明在 `features`、`plugin`）。原生面板只对支持 `dshGo` 桥接的主机显示，手机上使用 **本机引擎** 最直接；DSH Go 经 DSH Remote 连接时通常不显示原生插槽。
- **兼容**：`dshGo.v = 1`，原生视图 `v = 2`，只使用旧版 App 也认识的节点并保留文字回退。适配依据为 `ccch1mneyyy/dsh-go` 仓库 `docs/plugins/` 与 `@dsh-go/plugin-kit` 校验器；官方校验器和测试桥已通过，但本机没有手机，因此未做真机截图验证。

### 安装到手机（Android，从本地导入）

1. 从 [Releases](https://github.com/bgsxyd0813-sudo/dsh-aliyun-billing/releases/latest) 下载 `dsh-aliyun-billing-1.1.0.tgz` 并传到手机。注意 DSH Go「从本地导入」只收 `npm pack` 的 `.tgz`，**不收 ZIP 或文件夹**。
2. 在 DSH Go 选择 **本机** 主机并启动本机引擎；打开 **设置 → 插件 → 已安装 → 从本地导入**，选这个 `.tgz`，确认包名 `@local/aliyun-billing`、版本 `1.1.0`，安装并按提示启用/重启引擎。
3. 手机本机引擎是独立的 DSH，**不会自动共享电脑的凭据**。在手机的本机引擎终端里把你在 RAM 创建的两个只读凭据写入该主机的 `$DSH_HOME/.credentials.yaml`（Android 本机环境通常是 `/root/.dsh/.credentials.yaml`），保留 `refs:` 下的其他已有条目：

   ```yaml
   refs:
     ALIYUN_BILLING_ACCESS_KEY_ID: 你的AccessKeyId
     ALIYUN_BILLING_ACCESS_KEY_SECRET: 你的AccessKeySecret
   ```

4. 回到 DSH Go 对话页，输入框上方出现余额状态条后点按，即可打开原生面板。若显示待配置或权限错误，先检查只读 AccessKey 与 `AliyunBSSReadOnlyAccess`，再点「刷新余额」。

iPhone / HarmonyOS 没有 Android 的本地导入入口；可以等插件发布到 npm 后从市场安装，或把插件放到该主机可访问的位置后在对应主机用 `dsh plugin ... add` 安装。没有本机原生桥时，仍可使用桌面 DSH Web 的插件页面。

### 开发与自查

`dsh-go.js` 是纯视图/数据构造，`dsh-go-runtime.js` 负责状态条和面板订阅，`index.js` 负责凭据、签名与两个可选接缝的注册；没有第三方依赖或构建步骤。使用 DSH Go 作者的 `@dsh-go/plugin-kit` 验证：

```sh
node sdk/plugin-kit/bin/check.mjs /path/to/aliyun-billing-plugin --load --json
```

结果为「原生界面能显示（状态条 1 · 面板 1）」，面板中英文视图均 `ok: true`，仅有无害的对比度自动校正提示；清单/宿主无错误，`createTestHost` 的订阅、绑定、复制、刷新、错误/零券/旧数据状态均已验证。

## 分享给其他人

分享时只发送本仓库源码目录，或从 [Releases](https://github.com/bgsxyd0813-sudo/dsh-aliyun-billing/releases/latest) 下载 `dsh-aliyun-billing-1.1.0.tgz`（手机导入）或桌面 ZIP。**不要发送自己的 DSH 凭据文件、浏览器资料或账户截图**；API Key 与余额属于各自的账户。

接收方按以下步骤安装：

1. 把插件解压到一个不会随手删除的固定目录，例如 `D:\dsh-plugins\aliyun-billing-plugin`。DSH 的本地目录安装会链接到这个目录，安装后移走或删除原目录会导致插件失效。
2. 在 DSH 左侧进入 **插件**，点击 **添加插件**，选择安装第三方插件 / 本地目录，填入解压后 `aliyun-billing-plugin` 目录的绝对路径，完成安装并按提示启用。也可以在对话中让助手使用 `plugin_manager` 的 `install_bundle`，目标写该绝对路径。需要 DSH `0.3.0-rc.2` 或兼容的新版本，且本机能访问 `business.aliyuncs.com`。
3. 接收方使用**自己的**阿里云账号，在 RAM 访问控制中创建一个无控制台登录权限的专用用户，授予系统策略 `AliyunBSSReadOnlyAccess`，并创建该用户的 AccessKey。不要分享或使用别人的 AccessKey，也不建议给插件主账号的 AccessKey。
4. 打开 DSH 的本机凭据文件（默认 `%USERPROFILE%\.dsh\.credentials.yaml`），在已有的 `refs:` 下添加接收方自己的两项凭据，保留文件中原本的其它条目：

   ```yaml
   refs:
     ALIYUN_BILLING_ACCESS_KEY_ID: 接收方的AccessKeyId
     ALIYUN_BILLING_ACCESS_KEY_SECRET: 接收方的AccessKeySecret
   ```

   保存后 DSH 会自动重新载入凭据。回到左侧「阿里云余额」，点击「刷新余额」即可看到接收方自己的余额。凭据内容只需本机 DSH 使用，不会随插件或网页发送给分享者。

如果要公开发布到 npm 供人自助安装，请先把 `package.json` 的 `name` 改成自己在 npm 上唯一的公开包名、将 `private` 改为 `false`，补充许可证与源码仓库信息，再执行 `npm publish --access public`。第三方使用者可在「添加插件」中填写该 npm 包名安装。当前代码没有第三方依赖或构建脚本。

插件关闭或从 DSH 移除后不再注册读取路由；主机上的阿里云 RAM 用户和 AccessKey 不会被自动删除。如不再需要，请前往阿里云 RAM 控制台停用该 AccessKey 并删除 `dsh-billing-viewer`。

## 许可证

[MIT](LICENSE)。本项目不是阿里云或 DeepSeek 官方项目；DSH Go 是其作者与社区的独立第三方客户端。请仅使用已获授权的账号与 AccessKey。
