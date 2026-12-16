# AI Lesson Planner

AI Lesson Planner 是一个面向教学场景的 AI 备课与学习管理系统。项目包含教师端、学生端、Flask 后端 API、Vite/React 前端壳层，以及用于论文/实验的 AI 模型评测脚本。

## 测试版试用

登录教师端后，打开 **教案生成**，选择年级、学科和课时，输入课题或点击 **填入示例**。可展开选填项调整目标和活动。生成中会显示预计剩余时间，收到结果后可以编辑、保存版本和下载 PDF。请在发布给学生前核对内容、答案和课程要求。

在 **课件制作** 中选择最近的教案，或从空白大纲开始。用空行分隔幻灯片，每页首行为标题。可切换配色、逐页预览并下载可编辑的 PPTX。课件大纲保留在当前页面，离开前请下载。

教师可导入学生账号。学生首次用默认密码登录需先改密。学生端支持按状态查找练习、保存草稿、继续作答和查看教师反馈。正式交卷后不能覆盖原答卷，待批改的主观题不计入已评成绩。

## 功能概览

- 教师注册、登录、个人资料与密码管理
- 班级创建、学生导入、班级统计与学生账号管理
- AI 教案生成、历史记录、版本回滚与验证日志
- AI 习题生成、自适应练习、变式题与发布
- 教学资源发布、学生提交、教师评阅与 AI 摘要
- 学生作业、练习、错题回顾、成绩与学习分析
- 知识库导入与资源/知识点统计
- AI 模型对比实验、自动化测试用例与论文辅助报告

## 技术栈

- 后端：Python、Flask、Flask-SQLAlchemy、PyMySQL、Flask-CORS、PyJWT、python-dotenv
- 数据库：MySQL，字符集建议使用 `utf8mb4`
- AI 服务：OpenAI API 用于教案和习题生成，Google Gemini 用于学情分析等通用文本生成
- 前端：Vite、React、React Router、Lucide React，并兼容已有静态 HTML/CSS/JS 页面
- 测试与实验：Python 脚本、JSON/CSV 测试数据、OpenPyXL、Matplotlib

## 目录结构

```text
.
├── backend/                 # Flask 后端
│   ├── app.py               # 后端启动入口
│   ├── requirements.txt     # Python 依赖
│   ├── app/
│   │   ├── api/             # 认证、用户、教案、习题、班级、资源、学生接口
│   │   ├── models/          # SQLAlchemy 数据模型
│   │   ├── services/        # AI、资源、知识库、诊断等业务服务
│   │   ├── schemas/         # 结构化数据 schema
│   │   └── utils/           # 认证、响应、JSON 处理工具
│   └── scripts/             # 辅助脚本
├── frontend/                # Vite/React 前端
│   ├── src/                 # React 应用壳层与共享组件
│   ├── teacher/             # 教师端静态页面
│   ├── student/             # 学生端静态页面
│   ├── css/ js/ assets/     # 公共静态资源
│   └── package.json
├── test/                    # 自动化测试、测试计划与提示词测试数据
├── AItest/                  # AI 模型评测、论文实验与统计脚本
└── nginx/                   # 本地反向代理与静态服务配置
```

## 环境要求

- Python 3.10+
- Node.js 20+（用于 Vite 前端）
- MySQL 8 或兼容版本
- 可用的 OpenAI / Gemini API Key（仅 AI 生成功能需要）

## 后端配置

1. 创建数据库：

```sql
CREATE DATABASE ai_lesson_planner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 在 `backend/.env` 中配置环境变量：

```env
SECRET_KEY=dev-secret
JWT_SECRET=dev-secret

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ai_lesson_planner
DB_USER=root
DB_PASSWORD=

OPENAI_API_KEY=your_openai_key
OPENAI_BASE_URL=https://api.openai.com/v1
LESSON_GENERATION_MODEL=gpt-6-sol
LESSON_MAX_COMPLETION_TOKENS=12000
OPENAI_TIMEOUT_SECONDS=300
OPENAI_RETRY_COUNT=1

GEMINI_API_KEY=your_gemini_key
EXERCISE_GENERATION_MODEL=gpt-5-mini
EXERCISE_MAX_COMPLETION_TOKENS=12000

CORS_ORIGINS=http://127.0.0.1:8001,http://localhost:8001,http://127.0.0.1:8000,http://localhost:8000
FLASK_DEBUG=1
FLASK_USE_RELOADER=0
```

说明：后端启动时会调用 `db.create_all()` 自动创建数据表，并补齐部分旧表字段。

教案默认使用 [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol)。已有的 `backend/.env` 会覆盖默认值，升级时请将其中的 `LESSON_GENERATION_MODEL` 设为 `gpt-6-sol` 并重启后端。教案和习题模型分别配置，教案不会自动切换到其他型号。账号需要具备目标模型的 API 权限，生成会产生使用费用。登录后的模型标签显示当前配置，新教案的历史记录会保留生成时的型号。

## 启动后端

在项目根目录执行：

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python backend\app.py
```

默认服务地址：

```text
http://127.0.0.1:5000
```

健康检查：

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
```

预期返回：

```json
{"status":"ok"}
```

## 启动前端

```powershell
cd frontend
npm install
npm run dev
```

默认访问地址：

```text
http://127.0.0.1:8001
```

常用入口：

- 教师登录：`/login`
- 教师工作台：`/teacher`
- 学生登录：`/student/login`
- 学生工作台：`/student`

开发和预览服务均将同源 `/api` 请求转发到 `http://127.0.0.1:5000`。如需更换后端地址，请同步调整 `frontend/vite.config.js` 和部署代理。登录注册使用 React，教学和学习页面使用独立文档，支持原有 HTML 链接。账号资料、密码和班级管理接口需要登录令牌。

## 构建前端

```powershell
cd frontend
npm run build
npm run preview
```

构建会将登录入口、工作区页面以及 PDF、KaTeX 和 PowerPoint 依赖打包至 `dist`。请通过 Vite 或部署后的站点访问，不要直接打开源码 HTML。

## 自动化测试

在项目根目录运行下列检查。Python 测试使用内存 SQLite，浏览器测试使用模拟接口，无需真实学生账号或模型调用。浏览器测试需要本机 Chrome，也可通过 `CHROME_PATH` 指定 Chromium 可执行文件。

```powershell
.\venv\Scripts\python.exe -m unittest discover -s test -p "test_*.py"
.\venv\Scripts\python.exe test\run_all_tests.py --offline
node test\lesson_diff_test.cjs
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run test:browser
```

离线报告保存到 `logs/offline-checks.md`。浏览器检查包含双端登录、教案生成模拟、八项进度检查、移动布局和 CSV、PDF、PPTX 下载。

### 独立测试数据库联调

下列命令会向运行中的后端写入测试账号和班级，请先连接独立的测试数据库并启动后端。

```powershell
.\venv\Scripts\python.exe test\run_all_tests.py
```

测试覆盖核心闭环：

- 健康检查
- 教师注册/登录
- 学生自助注册拦截
- 班级创建、查询、详情、公共班级列表
- 学生导入与学生登录
- 学生作业列表
- 用户资料读取、更新与改密

报告会输出到：

```text
test/TEST_REPORT.md
```

## Prompt 测试数据

`test/` 目录中包含教案生成和习题生成的提示词测试集：

- `LESSON_PROMPT_TEST_CASES_20.json`
- `EXERCISE_PROMPT_TEST_CASES_20.json`
- `PROMPT_TEST_USAGE.md`

目标接口：

- `POST /api/lesson/generate`
- `POST /api/exercise/generate`

## AI 模型实验

`AItest/` 目录用于批量评测不同模型在小学数学教案/任务生成中的表现。

先在 `AItest/.env` 中配置需要测试的平台 Key：

```env
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GEMINI_API_KEY=your_gemini_key
DEEPSEEK_API_KEY=your_deepseek_key
QWEN_API_KEY=your_qwen_key
```

快速实验：

```powershell
.\venv\Scripts\python.exe AItest\run_quick_experiment.py
```

完整实验：

```powershell
.\venv\Scripts\python.exe AItest\run_experiments.py
```

生成汇总结果：

```powershell
.\venv\Scripts\python.exe AItest\summarize_results.py
```

输出通常位于：

```text
AItest/results/
```

## 常见问题

### 数据库连接失败

检查 `backend/.env` 中的 `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD` 是否正确，并确认 MySQL 服务已启动。

### 前端请求失败或 CORS 报错

确认后端已启动，并检查：

- 前端的 `VITE_API_BASE_URL`
- 后端的 `CORS_ORIGINS`
- 浏览器访问地址是否与 CORS 白名单匹配

### AI 生成功能不可用

教案和习题生成依赖 `OPENAI_API_KEY`，共用 `OPENAI_BASE_URL`、超时与重试配置；习题模型和输出预算可分别通过 `EXERCISE_GENERATION_MODEL`、`EXERCISE_MAX_COMPLETION_TOKENS` 调整。部分分析能力依赖 `GEMINI_API_KEY`。如果只测试基础业务链路，可以暂时不配置 API Key。

### 表结构不完整

开发环境下后端启动会自动创建表，并补齐 `student_profiles`、`lessons` 的部分字段。如生产环境需要更严格的版本管理，建议补充迁移工具。

## 安全提醒

- 不要提交 `backend/.env`、`AItest/.env` 或任何真实 API Key
- 不要把 API Key 写入前端 JS 文件
- 数据库密码、JWT 密钥和第三方 API Key 应在部署环境中单独配置

