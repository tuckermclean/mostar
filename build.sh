#!/bin/sh
# Join the same decision engine and traits used by the headless runner.
set -e
cd "$(dirname "$0")/src"
{
 cat p0.html p1.js world.js vocabulary.js ledger.js customs.js neighbourhood.js
 node -e "const {needs,resources,profiles}=require('../experiments/lane/lane.json');console.log('const townTraits='+JSON.stringify({needs,resources,profiles})+';')"
 cat pursuit.js p2.js p3.js p4.js p5.js p6.js p7a.js p7.js life.js p7b.js town.js intentions.js law.js p8.js p9.js jump.js meals.js supplies.js manners.js street.js fauna.js network.js atlas.js p10.js
 printf '</script></body></html>\n'
} > ../index.html
sed '1,/<script type="module">$/d' ../index.html | sed '$d' > /tmp/c.mjs
node --check /tmp/c.mjs
wc -c ../index.html
