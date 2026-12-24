# 手绘界面

和 `../valley/paint.js` 的画面同一套画法：旧水彩纸、拉过去的一笔颜色、淡彩图标、毛笔标题。四个界面：标题、行车、车上的家、公路图册。可点的原型，还没有接进游戏。

- `paint.py`：图标由 `../ui-kit/sprites.png` 的造型重画成淡彩加铅笔线；纸、笔触按钮、储物格和地图都由脚本画出。
- 地图只给走过的地方上色，没去过的只有铅笔等高线。
- 红色只给当前要做的事、警报和地点。
- 字体：霞鹜文楷（正文）、马善政毛笔（标题），都是 SIL OFL 1.1，只打包用到的字。

```
python3 paint.py
npm pack lxgw-wenkai-webfont @fontsource/ma-shan-zheng   # 分别解到 $FONTS/f_lxgw-wenkai-webfont 和 $FONTS/f_ma-shan-zheng
FONTS=... python3 build.py <输出.html>
```

物品说明、地名和台词是占位文字。“读一读”“放回”等物品按钮只有样子，还没有功能。`../ui-kit` 是停用的像素版。
