@echo off
chcp 65001 >nul
title 初始化数据库
echo ==========================================
echo   初始化数据库（建库 + 导入数据）
echo ==========================================
echo.

set MYSQL=_tools\mariadb\mariadb-11.4.4-winx64\bin\mysql.exe

echo 检查数据库是否已启动...
powershell -NoProfile -Command "$ok = (Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 -WarningAction SilentlyContinue).TcpTestSucceeded; if(-not $ok){ Write-Host '数据库未启动'; exit 1 } else { Write-Host '数据库已启动'; exit 0 }"
if %errorlevel% neq 0 (
    echo 请先运行 start.bat 启动数据库，或手动启动 MariaDB
    pause
    exit /b 1
)

echo 导入 schema...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/schema.sql"

echo 导入基础数据...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/seed.sql"

echo 导入资料类型...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/seed_cms_type.sql"

echo 导入补充数据（分享/广告/白名单/生肖图/图库/模板/开奖时间）...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/seed_extra.sql"

echo 导入真实开奖数据（香港 811 期 + 澳门 2453 期）...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/seed_opendata.sql"

echo 导入真实生肖/五行映射（2020-2026）...
%MYSQL% --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "source sql/seed_zodiac_real.sql"

echo.
echo 初始化完成！数据库 jcvip 已就绪。
pause
