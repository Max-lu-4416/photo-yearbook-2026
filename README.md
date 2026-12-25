# 2026 摄影年报

**在线浏览：[https://max-lu-4416.github.io/photo-yearbook-2026/](https://max-lu-4416.github.io/photo-yearbook-2026/)**

通过拍摄日历、足迹地图和器材排行回顾 2026 年的摄影活动。数据覆盖 1 月 27 日至 10 月 6 日。去重后共有 **8,085 张**、**26 个拍摄日**。7 月拍摄最多，共 **4,531 张**。

## 打开与部署

用浏览器打开 `index.html` 即可离线浏览。需要 HTTP 预览时，在仓库根目录运行 `python -m http.server 8000`，打开 `http://localhost:8000/`。所需资源随仓库提供，浏览器直接加载 HTML、CSS 和 JavaScript。

GitHub Pages 使用 `main` 分支的根目录作为发布源。`.nojekyll` 让 Pages 直接发布静态文件。资源采用相对路径，站点可以放在 GitHub Pages 的仓库子路径下。

## 文件入口

| 文件 | 用途 |
| --- | --- |
| `index.html` | 页面结构与首页、拍摄节奏、足迹、排行的导航锚点 |
| `assets/yearbook.css` | 深蓝主题、排版和响应式样式 |
| `assets/yearbook.js` | 月度图表、日历选中状态、地图交互和设备筛选 |
| `assets/report-data.js` | 年报的唯一汇总数据入口，包含日期、地点、排行和照片引用 |
| `assets/map-land.js` | Natural Earth 底图坐标，供 Canvas 绘制 |
| `assets/images/` | 封面和地点详情使用的 JPEG 预览图 |

## 数据约定

- `months` 按 1–12 月排列。`days` 以 `YYYY-MM-DD` 为键，按 EXIF 拍摄日期生成。每个日期的 `count` 是拍摄帧数。
- 重复 RAW、配对 JPG 和后期衍生文件从拍摄帧统计中剔除。月份合计和日期合计均为 8,085。地图统计覆盖其中 8,082 张。
- `stations` 使用稳定的地点 ID。地图点位采用 **纬度、经度** 顺序。区域汇总的 `members` 引用分站 ID，核算总张数时每张照片算一次。
- `rankings` 包含全部设备、尼康相机和 DJI 航拍三组。焦距榜按 35mm 等效值归组，页面标题用「焦距」。DJI Mini 3 归入 24mm。光圈榜只统计尼康相机。

## AI 协作约定

1. 改文案或主题时优先编辑 `index.html` 或 `assets/yearbook.css`。改交互时查看 `assets/yearbook.js`。
2. 改拍摄数据时编辑 `assets/report-data.js`，同时核对月份、日历、地图与排行中的受影响数值。地点 ID 与照片引用必须能对应。
3. 公开内容限定为汇总数据、区域级点位和去除拍摄元数据的 JPEG 预览。南昌按城市级显示，宝鸡与永太乡的记录合并为「陕西」，共 266 张。访客从下方列表进入地点详情，地图画布上只画底图和圆点。
4. 提交前打开首页，核对 8,085 张与 26 个拍摄日。依次验证月份切换、日期选中、地图详情、排行筛选和窄屏布局。发布后以未登录状态打开 Pages 地址，确认页面能加载。

摄影作品由作者提供。底图来自 [Natural Earth](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/)，底图数据转换所用的 World Atlas 许可见 `index.html` 末尾。
