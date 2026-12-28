timeout 590 python3 ${SHOT:-shot.py} "$@" 2>&1 | grep -v "ReadPixels\|ERR_FAILED" | cat | head -90
