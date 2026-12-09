# 这个目录的改动说明（相对库里那份 ascii-sharks 原包）

原包来自 E:\Download\leibox-ascii-sharks-react.zip（@leibox/ascii-sharks 的 React 版）。
为了放进首页首屏，下面三处动了手，升级原包时记得一并带上，否则效果会回退。

## AsciiSharksEngine.js

1. **字体先去本地找**
   `.ao-canvas` 和正文用的是包里内嵌的两份 woff2（base64 塞在 CSS 里，解码后约 68 KB + 61 KB）。
   两个 `@font-face` 的 `src:` 前面各加了 `local("AsciiOceanMono")` / `local("AsciiOceanSans")`：
   系统里装了同名字体就用本地的，不再下载内嵌那份；没装还是走内嵌，观感一致。

2. **场景高度跟着容器走**
   `.ao-scene` 原来是 `height: var(--motion-height, 880px); min-height: 480px`，固定 880px。
   首屏只有 820px 高时，超出的部分直接被裁掉，鲨鱼游出可视区就看不到了。
   改成 `height: var(--motion-height, 100%)` 并去掉 `min-height`，配合 shark-hero.tsx 把高度设成 100%。

3. **两个上游 bug 的补丁**
   - `.ao-composer` 自带 `position: absolute`，把 `hidden` 属性盖掉了：传 `showComposer: false` 输入框还是显示。补了 `.ao-composer[hidden]{display:none}`。
   - `.ao-scene[data-preview=true]` 那条规则里有一句 `--ao-bg:#f4f4f4`，但 `#f4f4f4` 少了 `#`，整条声明失效。补上。

## AsciiSharksEngine.fallback.js

同一份引擎文件，只是把上面两个 base64 字体换成了 1 字节占位，剩下约 87 KB。
本仓库现在引用的是完整版；如果哪天觉得首屏体积不划算，把 `AsciiSharks.tsx` 里的 import 指到这个文件即可，
字形会退回系统等宽字体（Geist Mono / Menlo / Consolas），构图不变。
