@echo off
REM Double-click to open the planner with saving turned on.
cd /d "%~dp0"
where py >nul 2>nul && (py start.py) || (python start.py)
if errorlevel 1 (
  echo.
  echo Python is not installed. You can still double-click index.html to use the planner,
  echo and use the "Copy picks" button to hand your picks to Claude.
  pause
)
