@echo off
setlocal DisableDelayedExpansion
set "DEST=%LOCALAPPDATA%\Faresnov\Shopfloor Insights"
if not exist "%~dp0shopfloor-insights.html" (
  echo Extract the complete ZIP before installing.
  exit /b 1
)
echo Installing the offline web app for this Windows user into "%DEST%".
mkdir "%DEST%" 2>nul
mkdir "%DEST%\examples" 2>nul
for %%F in (shopfloor-insights.html Launch.cmd Uninstall.cmd LICENSE QUICKSTART.md CASE_STUDIES.md ADVANCED_ANALYTICS.md) do (
  copy /y "%~dp0%%F" "%DEST%\%%F" >nul || exit /b 1
)
for %%F in (demo.csv measurements.csv downtime.csv oee-input.json shopfloor-example.xlsx case-drift.csv case-rework.csv case-capacity.csv) do (
  copy /y "%~dp0examples\%%F" "%DEST%\examples\%%F" >nul || exit /b 1
)
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $p=Join-Path ([Environment]::GetFolderPath('Programs')) 'Shopfloor Insights.lnk'; $w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut($p); $s.TargetPath=Join-Path $env:DEST 'shopfloor-insights.html'; $s.WorkingDirectory=$env:DEST; $s.Description='Shopfloor Insights - local manufacturing analytics'; $s.Save()" || exit /b 1
echo Installed. Search for Shopfloor Insights in Windows Start, or open Launch.cmd in the install folder.
echo No admin permissions, service or network connection are required. The default browser opens the app.
pause

