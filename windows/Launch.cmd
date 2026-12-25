@echo off
setlocal
if not exist "%~dp0shopfloor-insights.html" (
  echo Missing dashboard. Extract the entire ZIP before opening.
  exit /b 1
)
start "" "%~dp0shopfloor-insights.html"
