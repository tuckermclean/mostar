timeout 590 python3 shot.py "$@" 2>&1 | grep -v "ReadPixels\|ERR_FAILED" | cat | head -90
