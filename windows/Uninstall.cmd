@echo off
setlocal DisableDelayedExpansion
set "DEST=%LOCALAPPDATA%\Faresnov\Shopfloor Insights"
echo Removing known Shopfloor Insights installed files and Start shortcut only.
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $p=Join-Path ([Environment]::GetFolderPath('Programs')) 'Shopfloor Insights.lnk'; if(Test-Path -LiteralPath $p){Remove-Item -LiteralPath $p}" || exit /b 1
for %%F in (shopfloor-insights.html Launch.cmd LICENSE QUICKSTART.md CASE_STUDIES.md ADVANCED_ANALYTICS.md) do if exist "%DEST%\%%F" del /q "%DEST%\%%F"
for %%F in (demo.csv measurements.csv downtime.csv oee-input.json shopfloor-example.xlsx case-drift.csv case-rework.csv case-capacity.csv) do if exist "%DEST%\examples\%%F" del /q "%DEST%\examples\%%F"
rmdir "%DEST%\examples" 2>nul
echo Your own reports and data were not removed. This uninstall script is left for reference.
pause

