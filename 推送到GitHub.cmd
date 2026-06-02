@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo Pushing main to GitHub...
echo Remote: https://github.com/kusakusa1001/PTCG-AI-BATTLE.git
echo.
git push -u origin main
echo.
if errorlevel 1 (
  echo Push failed. Please make sure GitHub authentication is configured on this computer.
) else (
  echo Push completed.
)
pause
