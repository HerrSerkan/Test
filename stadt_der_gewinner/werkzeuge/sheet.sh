# sheet.sh dir out.jpg cols [tiktok]
cd "$1" && ls t_*.jpg | sort -t_ -k2 -g | sed "s#^#file '$1/#;s/\$/'/" > "${TMPDIR:-/tmp}/l_$$.txt"
VF="scale=300:-1,tile=$3"
[ "$4" = tt ] && VF="drawbox=x=0:y=0:w=iw:h=230:color=red@0.35:t=fill,drawbox=x=0:y=1480:w=iw:h=440:color=red@0.35:t=fill,drawbox=x=940:y=700:w=140:h=780:color=red@0.35:t=fill,$VF"
ffmpeg -v error -y -f concat -safe 0 -i "${TMPDIR:-/tmp}/l_$$.txt" -vf "$VF" -frames:v 1 "$2"
