@echo off
chcp 65001 >nul
echo ================================================
echo   새싹학교 1-1 (초등학교 1학년 1학기 학습 앱)
echo   http://localhost:8080 에서 실행합니다...
echo ================================================
start "" http://localhost:8080
python -m http.server 8080
