@echo off
chcp 65001 >nul
cd /d "%~dp0"
title ramen-teru-website アップロード

echo.
echo ========================================
echo   GitHub アップロード支援
echo   lijia3572-oss/ramen-teru-website
echo ========================================
echo.

python copy-to-github.py 2>nul

echo GitHub リポジトリと ramen-teru フォルダを開きます...
echo.
echo 【必須】次をドラッグして GitHub にアップロード:
echo   index.html  menu-detail.html  style.css  script.js
echo   data フォルダ  ramen.jpg フォルダ
echo.
echo 【必須】GitHub Pages を有効化:
echo   Settings ^> Pages ^> Branch: main / root
echo.

start explorer "%~dp0ramen-teru"
start "" "https://github.com/lijia3572-oss/ramen-teru-website/upload/main"
start "" "https://github.com/lijia3572-oss/ramen-teru-website/settings/pages"

pause
