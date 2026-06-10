# 通用数据清洗器 / Universal Data Cleaner

在浏览器本地清洗 CSV、Excel 和 JSON 脏数据。  
Clean messy CSV, Excel, and JSON files locally in your browser.

通用数据清洗器可以自动规范列名、删除重复数据、推断常见数据类型、统一缺失值、预览清洗结果，并导出干净数据。所有处理都在浏览器中完成，文件不会上传到服务器。

## 功能特性

- **本地优先：** 文件在浏览器中解析和清洗，适合处理敏感数据。
- **多格式导入：** 支持 `CSV`、`XLSX`、`XLS` 和 `JSON`。
- **自动清洗：** 去除前后空格、统一缺失值、删除空行空列、删除重复行、规范列名。
- **类型推断：** 自动识别数字、布尔值和日期。
- **清洗报告：** 展示清洗动作、行列变化和列画像。
- **双语界面：** 支持中文和英文切换。
- **数据导出：** 支持导出为 `CSV` 或 `JSON`。

## 示例数据

可以用内置示例文件快速体验：

```txt
public/sample-messy-data.csv
```

## 快速开始

```bash
npm install
npm run dev
```

然后打开 Vite 输出的本地访问地址。

## 构建

```bash
npm run build
```

## 技术栈

- `Vite`
- `React`
- `TypeScript`
- `PapaParse`
- `SheetJS/xlsx`

## MVP 路线图

- [x] 拖拽上传文件
- [x] 解析 CSV、Excel 和 JSON
- [x] 自动清洗管道
- [x] 清洗报告
- [x] CSV 和 JSON 导出
- [x] 中文 / 英文语言切换
- [ ] 手动重命名列
- [ ] 按指定列去重
- [ ] 保存清洗规则模板
- [ ] 清洗前后差异对比

## 项目定位

这个项目适合经常收到脏表格的分析师、运营、独立开发者和数据工程初学者，用来在导入 BI 工具、数据库、CRM 或内部后台之前快速清洗数据。

## License

MIT
