@echo off
REM Skill Tracker - 一键启动脚本（生产模式）
REM 用法：双击运行，或在命令行执行 start.bat

chcp 65001 >nul
title Skill Tracker - 启动

echo ========================================
echo   Skill Tracker 生产模式启动
echo ========================================
echo.

REM 切换到脚本所在目录
cd /d "%~dp0"

REM 检查 Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js 18+
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查后端依赖
if not exist "server\node_modules" (
    echo [信息] 后端依赖未安装，正在安装...
    cd server
    call npm install
    if errorlevel 1 (
        echo [错误] 后端依赖安装失败
        pause
        exit /b 1
    )
    cd ..
)

REM 检查前端构建产物
if not exist "server\public\index.html" (
    echo [信息] 前端未构建，正在构建...
    if not exist "client\node_modules" (
        echo [信息] 前端依赖未安装，正在安装...
        cd client
        call npm install
        if errorlevel 1 (
            echo [错误] 前端依赖安装失败
            pause
            exit /b 1
        )
        cd ..
    )
    cd client
    call npm run build
    if errorlevel 1 (
        echo [错误] 前端构建失败
        pause
        exit /b 1
    )
    cd ..
)

REM 创建 .env（如果不存在）
if not exist "server\.env" (
    echo [信息] 创建 .env 文件...
    copy "server\.env.example" "server\.env" >nul
)

REM 启动后端服务
echo.
echo [启动] 正在启动 Skill Tracker...
echo [信息] 访问地址: http://localhost:3001
echo [信息] 按 Ctrl+C 停止服务
echo.

cd server
call npm start
