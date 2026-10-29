@echo off
title AgriGuard AI - Edge Agricultural Defense System
echo =================================================================
echo   AgriGuard AI - Edge Crop Disease Detection & Pest Management
echo =================================================================
echo.
echo Starting local edge server...
echo.

REM Open browser after 2 seconds
start "" http://localhost:5000

REM Run Python application
python app.py

pause
