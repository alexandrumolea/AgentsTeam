#!/bin/zsh
# render.sh <dir cu svg> : face <nume>-1024.png pentru fiecare svg
D=$1
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for f in $D/*.svg; do
  b=${f:r}
  P=$(mktemp -d)
  perl -e 'alarm 60; exec @ARGV' "$CH" --headless=new --user-data-dir=$P --hide-scrollbars --force-device-scale-factor=1 --window-size=1024,1024 --default-background-color=00000000 --screenshot=$b-1024.png "file://$f" >/dev/null 2>&1
  rm -rf $P
done
