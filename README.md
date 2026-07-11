# 爆款短剧中枢

面向漫剧/短剧公司的内部创作平台，包含剧本生成、S级评分评估、项目保存和 Markdown 导出。

## 启动

```powershell
.\run.ps1
```

打开：

```text
http://127.0.0.1:7860
```

## AI 配置

不配置 API Key 时，平台会使用本地规则引擎，适合演示和流程验证。

如需接入真实 AI，在 PowerShell 中设置：

```powershell
$env:OPENAI_API_KEY="你的Key"
$env:OPENAI_MODEL="gpt-5.2"
.\run.ps1
```

## 功能

- 爆款短剧剧本生成：类型、目标用户、集数、平台、情绪基调、制作约束。
- S级商业评估：开场钩子、情绪浓度、结构、市场匹配、制作可行、差异化。
- 项目库：保存生成稿和评估结果。
- 导出：下载 Markdown，便于交给编剧、制片或投放团队。
- GitHub Pages：`docs/` 目录是纯静态发布版本，不依赖 Python 后端。

## 目录

```text
app.py               后端服务和AI/规则引擎
static/              前端页面、样式、交互脚本和视觉资产
data/projects.json   本地项目库
run.ps1              Windows 一键启动脚本
```
