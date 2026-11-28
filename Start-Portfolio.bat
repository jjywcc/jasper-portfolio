@echo off
cd /d "%~dp0"
echo Starting Jasper's Portfolio at http://127.0.0.1:8767/index.html?intro=1
start "" "http://127.0.0.1:8767/index.html?intro=1"
python -m http.server 8767 --bind 127.0.0.1
