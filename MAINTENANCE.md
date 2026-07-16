# Skill Tracker - 长期维护指南

> 适用于长期使用生产模式（`http://localhost:3001`）部署和维护本项目。

## 📋 目录

- [快速启动](#快速启动)
- [长期运行方案](#长期运行方案)
- [数据管理](#数据管理)
- [日常维护](#日常维护)
- [故障排查](#故障排查)
- [升级更新](#升级更新)

---

## 快速启动

### 一键启动（推荐）

双击项目根目录的 **`start.bat`**，脚本会自动：
1. 检查 Node.js 环境
2. 安装缺失的依赖（首次运行）
3. 构建前端（如未构建）
4. 创建 `.env` 配置文件（如不存在）
5. 启动后端服务

启动后访问：**http://localhost:3001**

### 一键停止

双击 **`stop.bat`** 即可停止服务。

### 手动启动

```bash
cd server
npm start
```

---

## 长期运行方案

有三种方案可选，从简单到稳定：

### 方案 A：每次手动启动（最简单）

- 每次需要时双击 `start.bat`
- 关闭窗口即停止
- 适用场景：临时使用、调试

### 方案 B：后台窗口启动（推荐）

创建一个 `start-background.vbs` 文件（已为你创建），双击后**无窗口后台运行**。

```vbs
' start-background.vbs
Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
WshShell.Run "cmd /c start.bat", 0, False
Set WshShell = Nothing
```

### 方案 C：注册为 Windows 服务（最稳定）✅ 推荐长期使用

使用 **nssm**（Non-Sucking Service Manager）将服务注册为 Windows 系统服务，支持：
- ✅ 开机自启
- ✅ 崩溃自动重启
- ✅ 系统日志集成

**安装步骤**：

1. 下载 nssm：https://nssm.cc/download
2. 解压后将 `nssm.exe` 放到 `C:\Windows\System32\` 或项目目录
3. 以管理员身份运行 CMD，执行：

```cmd
cd D:\开发\skill
nssm install SkillTracker
```

4. 在弹出的 GUI 中配置：
   - **Path**: `D:\开发\skill\server\node_modules\.bin\node.exe` 或系统 Node 路径
   - **Startup directory**: `D:\开发\skill\server`
   - **Arguments**: `src/index.js`
   - **Display name**: Skill Tracker

5. 启动服务：

```cmd
nssm start SkillTracker
```

6. 设为开机自启：

```cmd
sc config SkillTracker start= auto
```

**管理命令**：

```cmd
nssm start SkillTracker      # 启动
nssm stop SkillTracker       # 停止
nssm restart SkillTracker    # 重启
nssm status SkillTracker     # 状态
nssm remove SkillTracker     # 卸载
```

---

## 数据管理

### 数据存储位置

- **SQLite 数据库**: `D:\开发\skill\server\src\data\skill_tracker.db`
- **日志文件**: `D:\开发\skill\server\logs\app.log`
- **环境配置**: `D:\开发\skill\server\.env`

### 数据保留策略

| 数据类型 | 保留天数 | 清理时机 |
|----------|---------|---------|
| GitHub 技能榜单 | 7 天 | 每次更新时 |
| AI 资讯 | 30 天 | 每次更新时 |
| 更新日志 | 永久 | 手动清理 |

### 数据备份

**手动备份**（推荐每周一次）：

```cmd
copy "D:\开发\skill\server\src\data\skill_tracker.db" "D:\备份\skill_tracker_%date:~0,4%%date:~5,2%%date:~8,2%.db"
```

**自动备份**（使用 Windows 任务计划）：

创建一个 `backup.bat` 并添加到任务计划程序：

```bat
@echo off
set BACKUP_DIR=D:\备份\skill_tracker
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"
set FILENAME=skill_tracker_%date:~0,4%%date:~5,2%%date:~8,2%.db
copy "D:\开发\skill\server\src\data\skill_tracker.db" "%BACKUP_DIR%\%FILENAME%"
REM 保留最近 30 天的备份
forfiles /p "%BACKUP_DIR%" /m *.db /d -30 /c "cmd /c del @path" 2>nul
```

---

## 日常维护

### 每日自动任务

- ⏰ 每天北京时间 08:00 自动抓取数据（无需手动操作）
- 📊 每天首次抓取完成后，可访问网站查看最新数据

### 手动触发更新

**方式一：API 接口**

```bash
curl -X POST http://localhost:3001/api/update
```

**方式二：前端界面**

未来可加一个"立即更新"按钮（当前为 API 方式）

### 查看服务状态

```bash
curl http://localhost:3001/api/status
```

返回示例：

```json
{
  "code": 200,
  "data": {
    "lastUpdate": "2026-07-16T02:23:17.583Z",
    "status": "success",
    "skillsCount": 10,
    "newsCount": 15,
    "nextUpdate": "2026-07-17T00:00:00.000Z",
    "errorMessage": null
  }
}
```

### 查看日志

```bash
# 实时查看最新日志
type "D:\开发\skill\server\logs\app.log"
```

或用文本编辑器打开 `app.log` 查看完整日志。

---

## 故障排查

### 问题 1：访问 http://localhost:3001 无响应

**排查步骤**：

1. 检查服务是否运行：
   ```cmd
   netstat -ano | findstr :3001
   ```

2. 如果没有输出 → 启动服务：
   ```cmd
   start.bat
   ```

3. 如果有输出但仍无法访问 → 检查防火墙：
   ```cmd
   netsh advfirewall firewall add rule name="Skill Tracker" dir=in action=allow protocol=TCP localport=3001
   ```

### 问题 2：数据未更新

**排查步骤**：

1. 手动触发更新：
   ```bash
   curl -X POST http://localhost:3001/api/update
   ```

2. 查看日志最后几行：
   ```cmd
   powershell Get-Content "D:\开发\skill\server\logs\app.log" -Tail 50
   ```

3. 检查网络是否能访问外部数据源：
   - GitHub: https://github.com/trending
   - Hacker News: https://hn.algolia.com/
   - arXiv: https://arxiv.org/

### 问题 3：定时任务没触发

**原因**：node-cron 使用 UTC 时区，北京时间 8:00 = UTC 0:00。

**验证**：查看 `server\.env` 中的 `CRON_SCHEDULE` 是否为 `0 0 * * *`。

### 问题 4：better-sqlite3 报错

**原因**：Node.js 版本不兼容。

**解决**：
```bash
cd server
npm rebuild better-sqlite3
```

或参考 `package.json` 中的版本要求使用兼容的 Node.js 版本。

---

## 升级更新

### 升级前端

修改 `client/src/` 下的代码后：

```bash
cd client
npm run build
```

无需重启后端服务（前端是静态文件，会被自动加载）。

### 升级后端

修改 `server/src/` 下的代码后：

```bash
# 如果用 nssm 注册为服务
nssm restart SkillTracker

# 如果用 start.bat 启动
stop.bat
start.bat
```

### 添加新依赖

```bash
# 后端
cd server
npm install <package-name>
nssm restart SkillTracker  # 或重启 start.bat

# 前端
cd client
npm install <package-name>
npm run build
```

---

## 📞 更多信息

- 项目说明：参见 [README.md](./README.md)
- 产品需求：参见 [docs/PRD.md](./docs/PRD.md)
- 架构设计：参见 [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)

## 🛠️ 推荐工具

| 工具 | 用途 | 下载 |
|------|------|------|
| nssm | Windows 服务管理 | https://nssm.cc/ |
| Visual Studio Code | 代码编辑 | https://code.visualstudio.com/ |
| DB Browser for SQLite | 数据库可视化 | https://sqlitebrowser.org/ |
