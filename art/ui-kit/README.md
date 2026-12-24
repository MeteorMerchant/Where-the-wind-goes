# 手绘像素界面

世界写实，界面是手绘像素。四个界面：标题、行车、车上的家（储物）、公路图册。可点的原型，还没有接进游戏。

- 图标 24×24，共 20 个左右，固定配色、一格深色描边、光从左上来（`icons.py`）。
- 三种材质：旧铁皮（操作）、旧纸（信息）、格子（物品）。红色只给警报、地点和她的东西。
- 所有像素按屏幕整数倍显示，1080p 为 3 倍，不会糊。
- 行车界面只留车速、油、车况、温度和避雨棚，警报是一张贴在左上角的纸条。
- 字体 Fusion Pixel 12px（SIL OFL 1.1），只打包用到的字。

```
npm pack @fontsource/fusion-pixel-12px-proportional-sc   # 解开后用 FONT 指向其中的 woff2
python3 icons.py && FONT=... python3 build.py <输出.html>   # 需 pillow fonttools brotli
```

物品说明、地名和台词是占位文字。背景是 `../valley` 实时场景的截图。“读一读”“放回原处”等物品按钮只有样子，还没有功能。
