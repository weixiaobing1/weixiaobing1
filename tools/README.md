# weiwei 站的星空

这片夜空从 34 颗星开始。每一颗都对应[我提交给 Apache ShenYu 且已经合并的一个 PR](https://github.com/apache/shenyu/pulls?q=is%3Apr+is%3Amerged+author%3Aweixiaobing1)。

[编号表](./pulls.json)里的前九颗星连成了两个 W，取自 **w**ei**w**ei。后来加入的星星散落在雪山上方，老星星的位置保持不变。在 SVG 源码中搜索 `pr-8767` 就能找到 [#8767](https://github.com/apache/shenyu/pull/8767) 对应的星星。

[绘图脚本](./draw.mjs)用同一套像素坐标画出[晨雪](../art/dawn-train.svg)和[雪夜](../art/night-train.svg)。电车进站后会停一会儿。设备开启减少动态效果时，主页会选择对应的静态图，电车就停在橘猫旁边。

## 重绘

使用 Node.js 运行以下命令即可在仓库根目录离线重绘，无需安装 npm 包。

```sh
node tools/draw.mjs
```

要同步新星星，请用已登录的 GitHub CLI 运行 `node tools/draw.mjs --refresh`。[更新工作流](../.github/workflows/stars.yml)计划每天在北京时间 09:17 检查一次，只有增加 PR 编号时才提交新的动画和静态图。也可以从 [Actions](https://github.com/weixiaobing1/weixiaobing1/actions/workflows/stars.yml) 手动运行。
