#!/bin/bash
cd "$(dirname "$0")"
PORT=8767
echo "Starting Jasper's Portfolio at http://127.0.0.1:$PORT/index.html?intro=1"
(sleep 1 && open "http://127.0.0.1:$PORT/index.html?intro=1") &
python3 -m http.server $PORT --bind 127.0.0.1
