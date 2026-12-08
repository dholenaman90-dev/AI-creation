@echo off
cd /d "%~dp0"
echo Starting CONTRADICTION : 3AM...
start "" http://localhost:8767/index.html
python -m http.server 8767
