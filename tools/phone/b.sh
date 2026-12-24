#!/bin/zsh
cd "/Users/adam/claude code projects/lucid" && for f in src/*.js; do cp "$f" /private/tmp/claude-501/s/060401846421/scratchpad/n/chk.mjs; done; cat src/*.js > /private/tmp/claude-501/s/060401846421/scratchpad/n/chk.mjs && node --check /private/tmp/claude-501/s/060401846421/scratchpad/n/chk.mjs && node build.mjs
