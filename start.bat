@echo off
chcp 65001 >nul
title 六合彩图库论坛 - 一键启动
echo ==========================================
echo   六合彩图库论坛 / 嘉诚科技多合一系统
echo ==========================================
echo.

REM 检查数据库是否已启动
echo [1/3] 检查数据库 (127.0.0.1:3306) ...
powershell -NoProfile -Command "$ok = (Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 -WarningAction SilentlyContinue).TcpTestSucceeded; if(-not $ok){ Write-Host '数据库未启动，正在启动 MariaDB...'; exit 1 } else { Write-Host '数据库已启动'; exit 0 }"
if %errorlevel% neq 0 (
    start "MariaDB" /min cmd /c "_tools\mariadb\mariadb-11.4.4-winx64\bin\mysqld.exe --datadir=_tools/mariadb/data --port=3306 --bind-address=127.0.0.1"
    echo 数据库启动中，等待 5 秒...
    timeout /t 5 /nobreak >nul
)

REM 启动后端
echo [2/3] 启动后端 (端口 5239) ...
start "jcvip-server" /min cmd /c "cd server && npm start"

REM 启动前端
echo [3/3] 启动前端 (端口 5173) ...
start "jcvip-web" /min cmd /c "cd web && npm run dev"

echo.
echo 启动完成！
echo   前台: http://localhost:5173
echo   后台: http://127.0.0.1:5239/Home/jcvipadmin
echo   后台账号: ceshi / ceshi / 安全码 ceshi5201314
echo.
pause
