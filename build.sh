#!/bin/sh
# Joins src/ into index.html and checks the script parses.
cd "$(dirname "$0")/src" && cat p0.html p1.js world.js pursuit.js p2.js p3.js p4.js p5.js p6.js p7a.js p7.js life.js p7b.js town.js intentions.js law.js p8.js p9.js jump.js meals.js network.js atlas.js p10.js > ../index.html && printf '</script></body></html>\n' >> ../index.html && sed '1,/<script type="module">$/d' ../index.html | sed '$d' > /tmp/c.mjs && node --check /tmp/c.mjs && wc -c ../index.html
