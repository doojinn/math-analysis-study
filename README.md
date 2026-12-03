# 数分研习室

首版以《工科数学分析基础》第三版上册为目录，提供教材阅读、四个交互演示、知识库检索和基础答题反馈。

在项目根目录运行：

```powershell
python -m pip install pypdfium2 pillow
python build.py
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

浏览器打开 http://127.0.0.1:8765。本地构建生成 390 张可放大、翻页的原书页面，并从 `output/textbook_scan/pages.jsonl` 加载可展开的文字校对稿。原书 PDF 更新后请重新生成 `dist/book`。

`python build.py --public` 会生成可发布的静态版本。该版本包含自编练习、交互演示、目录和知识索引，完整教材 OCR 保存在本地。Netlify 配置使用这个构建命令。公开全文前需明确教材授权并完成校对。

本版练习按章节、知识点和题组筛选。填空接受数值和分数，单选按标准答案判定。来自指定题库的题目附原题号和 PDF 页码。AI 助教入口用于展示后续范围。
