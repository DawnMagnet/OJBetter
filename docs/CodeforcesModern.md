
# Codeforces Better! Modern（DawnMagnet）

这是 OJBetter 的 Codeforces 开发版分支。AtCoder、桥接器和原来的正式版用户脚本均未改动。

## 安装与开关

在 Tampermonkey 或 Violentmonkey 中导入此分支的
[Codeforces 开发版脚本](https://raw.githubusercontent.com/DawnMagnet/OJBetter/feat/codeforces-modern-fast/script/dev/codeforces-better.user.js)。
它与原版使用不同的脚本名和命名空间；请先停用原版，避免两个脚本同时操作网页。
它不跟随 Greasy Fork 自动更新，也不弹出上游的版本更新提示。语言文件仍沿用原项目。
脚本管理器的菜单可分别切换现代主题和无刷新题面速览；开关在下次正常加载页面时生效，不会立即刷新或清空编辑器。

## 使用方式

- **界面**：导航、表格、侧栏、题面、样例和脚本设置采用统一的色彩、间距和边框。使用原脚本的深浅色设置，窄屏把侧栏移到正文上方。
- **切题**：从已打开的竞赛或 Gym 题面点 A/B/C 标签。同场题面在单独的只读区域替换，不刷新页面，并支持浏览器后退/前进。Ctrl/Command + 点击仍是普通链接。
- **写题与提交**：原来的编辑器和草稿不移动、不重建。预览区没有提交控件，点击「打开本题原页 / 提交」才进目标题的完整页面。返回原题则恢复原有编辑器和滚动位置。快速读题时不运行目标页的脚本，也不自动提交。
- **提速**：单页最多缓存 8 道题的题面（1 分钟有效）。鼠标停留 300 ms 才预取，同一条在途请求可供点击使用；省流或 2G 模式不预取。快速连点时较早请求会取消或被丢弃。样例保留普通代码块，不启动 Monaco；编辑器和可美化的代码块需要时才加载 Monaco。没有新增第三方依赖。
- **回退**：重定向、登录/验证页、异常题号、8 秒超时和不支持的页面均不会取代原题。可重试或使用原页链接。榜单、博客、题库、提交等导航仍走原站，不尝试将整站改成 SPA。

## 验证

    cd tools/unit
    npm install --ignore-scripts --no-package-lock
    node --test test/codeforcesModern/index.node.js

用 Chrome 或 Chromium 实跑本地站点模型并生成浅色桌面和深色窄屏截图：

    # 设置 CHROME_PATH 为 Chrome/Chromium 可执行文件的绝对路径，然后从仓库根目录运行：
    node tools/unit/test/codeforcesModern/browser.cjs

上线前的真人账号核对项：进行中竞赛和 Gym、题面公式与图、不同题面的语言参数、浏览器前进/后退、返回原题后的草稿、目标题完整页面的正常提交入口。测试不要实际提交竞赛代码。
