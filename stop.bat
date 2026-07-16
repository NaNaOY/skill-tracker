@echo off
REM Skill Tracker - 停止服务脚本
REM 停止运行中的 Node.js 服务（端口3001）

chcp 65001 >nul
title Skill Tracker - 停止

echo ========================================
echo   Skill Tracker 停止服务
echo ========================================
echo.

REM 查找占用3001端口的进程
set PID=
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001 ^| findstr LISTENING') do (
    set PID=%%a
)

if defined PID (
    echo [信息] 找到服务进程 PID: %PID%
    taskkill /PID %PID% /F
    echo [成功] 服务已停止
) else (
    echo [信息] 没有运行中的 Skill Tracker 服务
)

echo.
pause
