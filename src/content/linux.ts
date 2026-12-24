import type { Exercise } from './types.ts'

// Safe, educational shell exercises: read-only commands, or changes confined to a scratch directory.
// Nothing here deletes system files, needs root to be useful, or touches the network beyond reads.
// In these template literals, write \\ for a backslash and \${ for ${.
// To add one: append an entry; topic and difficulty filters pick it up.

export const SHELL_TOPICS = ['Basics', 'Files', 'Text processing', 'Pipes & redirection', 'System', 'Scripting']

export const SHELL: Exercise[] = [
  // Basics
  {
    id: 'sh-basics-1', title: 'Where am I?', topic: 'Basics', difficulty: 'beginner',
    text: `pwd
ls -la
cd ~/projects
ls -lh --sort=time`,
    explanation: 'The first commands of every session: print the working directory, list files with details, move, and list again sorted by modification time.',
    breakdown: [['pwd', 'print the current directory'], ['ls -la', 'long listing, including hidden dotfiles'], ['cd ~/projects', '~ expands to your home directory'], ['ls -lh --sort=time', 'human-readable sizes, newest first']],
  },
  {
    id: 'sh-basics-2', title: 'Reading files', topic: 'Basics', difficulty: 'beginner',
    text: `cat /etc/os-release
head -n 5 /etc/passwd
tail -n 20 notes.txt
less +G app.log
wc -l *.txt`,
    explanation: 'Different ways to look at a file without changing it. less is the pager you use for anything long; +G jumps straight to the end.',
    breakdown: [['cat', 'print the whole file'], ['head -n 5', 'first 5 lines'], ['tail -n 20', 'last 20 lines'], ['less +G', 'open in a pager, starting at the end'], ['wc -l *.txt', 'count lines in every .txt file']],
  },
  {
    id: 'sh-basics-3', title: 'Getting help', topic: 'Basics', difficulty: 'beginner',
    text: `man grep
grep --help | head -n 30
type cd
which python3
apropos "copy files"`,
    explanation: 'When you forget a flag, the answer is already on your machine. type tells you whether a name is a builtin, an alias or a program.',
    breakdown: [['man grep', 'the full manual page'], ['--help | head', 'short help, first 30 lines'], ['type cd', 'cd is a shell builtin'], ['which python3', 'path of the program that would run'], ['apropos', 'search manual page descriptions']],
  },
  {
    id: 'sh-basics-4', title: 'Variables and quoting', topic: 'Basics', difficulty: 'intermediate',
    text: `name="Ada Lovelace"
echo "Hello, $name"
echo 'Hello, $name'
today=$(date +%Y-%m-%d)
echo "Report for \${today}: \${#name} characters in the name"`,
    explanation: 'Double quotes expand variables, single quotes keep everything literal. $(...) captures a command\'s output, and ${#var} is the length of a string.',
    breakdown: [['name="..."', 'no spaces around = in assignments'], ['"$name"', 'expanded inside double quotes'], ["'$name'", 'printed literally'], ['$(date +%Y-%m-%d)', 'command substitution'], ['${#name}', 'string length']],
  },
  {
    id: 'sh-basics-5', title: 'Dates and small sums', topic: 'Basics', difficulty: 'beginner',
    text: `date +%F
date -d "next friday" +"%A %d %B"
echo $((7 * 24))
seq 1 5
cal`,
    explanation: 'date prints the current time in any format you like, and GNU date also understands phrases such as "next friday". $((...)) does whole-number arithmetic.',
    breakdown: [['+%F', 'the date as YYYY-MM-DD'], ['-d "next friday"', 'use this date instead of now (GNU date)'], ['$((7 * 24))', 'arithmetic expansion'], ['seq 1 5', 'the numbers 1 to 5, one per line'], ['cal', 'a calendar of this month']],
  },
  {
    id: 'sh-basics-6', title: 'History and shortcuts', topic: 'Basics', difficulty: 'beginner',
    text: `history | tail -n 5
type cd
type ls
which bash
clear`,
    explanation: 'history lists what you typed before. type says whether a name is a shell builtin, an alias or a program, and which prints where a program is stored.',
    breakdown: [['tail -n 5', 'only the last five lines'], ['type cd', 'what the shell runs for this name'], ['which bash', 'full path of the program']],
  },
  {
    id: 'sh-basics-7', title: 'Wildcards and braces', topic: 'Basics', difficulty: 'beginner',
    text: `mkdir -p ~/scratch/names && cd ~/scratch/names
touch report-{jan,feb,mar}.txt photo{1..3}.jpg
ls *.txt
ls photo?.jpg
echo report-[jf]*`,
    explanation: 'The shell expands these patterns before the command runs. Braces create names whether or not the files exist; * ? and [ ] only match files that are there.',
    breakdown: [['{jan,feb,mar}', 'one word for each item'], ['{1..3}', 'a range: 1 2 3'], ['*.txt', 'any name ending in .txt'], ['photo?.jpg', '? is exactly one character'], ['[jf]*', 'starts with j or f']],
  },

  // Files
  {
    id: 'sh-files-1', title: 'A scratch workspace', topic: 'Files', difficulty: 'beginner',
    text: `mkdir -p ~/scratch/demo/{src,docs,tests}
cd ~/scratch/demo
touch src/main.sh docs/README.md
cp docs/README.md docs/README.backup.md
mv docs/README.backup.md docs/old-readme.md
tree ~/scratch/demo`,
    explanation: 'Create a nested directory tree in one command with brace expansion, then create, copy and rename files. Everything stays inside ~/scratch.',
    breakdown: [['mkdir -p', 'create parents as needed, no error if they exist'], ['{src,docs,tests}', 'brace expansion: three names from one word'], ['touch', 'create an empty file (or update its timestamp)'], ['cp / mv', 'copy, then move (rename)']],
  },
  {
    id: 'sh-files-2', title: 'Permissions', topic: 'Files', difficulty: 'intermediate',
    text: `ls -l src/main.sh
chmod u+x src/main.sh
chmod 640 docs/README.md
stat -c '%A %U:%G %n' src/main.sh docs/README.md
umask`,
    explanation: 'Each file has read, write and execute bits for the owner, the group and everyone else. 640 means owner rw-, group r--, others none.',
    breakdown: [['chmod u+x', 'add execute permission for the owner'], ['chmod 640', 'octal: 6=rw-, 4=r--, 0=---'], ["stat -c '%A %U:%G %n'", 'permissions, owner:group and name'], ['umask', 'default bits removed from new files']],
  },
  {
    id: 'sh-files-3', title: 'Finding files', topic: 'Files', difficulty: 'intermediate',
    text: `find ~/projects -name "*.md" -type f
find . -type f -size +10M -exec ls -lh {} \\;
find . -name "*.log" -mtime -2 -print
find . -type d -name node_modules -prune -o -name "*.ts" -print`,
    explanation: 'find walks a directory tree and tests each entry. -prune skips whole subtrees, which makes searches in big projects much faster.',
    breakdown: [['-name "*.md"', 'quote patterns so the shell does not expand them first'], ['-size +10M', 'larger than 10 MiB'], ['-exec ... {} \\;', 'run a command for each match; {} is the file'], ['-mtime -2', 'modified in the last 2 days'], ['-prune -o', 'skip node_modules, otherwise test the next expression']],
  },
  {
    id: 'sh-files-4', title: 'Archives and disk usage', topic: 'Files', difficulty: 'advanced',
    text: `tar -czf demo-$(date +%F).tar.gz -C ~/scratch demo
tar -tzf demo-*.tar.gz | head
du -sh ~/scratch/* | sort -rh | head -n 5
df -h --output=source,size,used,avail,target /`,
    explanation: 'Create a dated, compressed archive, peek inside without extracting, then find what takes the most space.',
    breakdown: [['tar -czf', 'create, gzip-compress, write to file'], ['-C ~/scratch demo', 'change directory first, so paths in the archive are short'], ['tar -tzf', 'list contents only'], ['du -sh | sort -rh', 'size per entry, largest first'], ['df -h --output=...', 'free space on the root filesystem']],
  },
  {
    id: 'sh-files-5', title: 'Links and paths', topic: 'Files', difficulty: 'intermediate',
    text: `mkdir -p ~/scratch/links && cd ~/scratch/links
echo "version 1" > app-1.0.txt
ln -s app-1.0.txt current.txt
readlink current.txt
realpath current.txt
basename /var/log/syslog.gz .gz
dirname /var/log/syslog.gz`,
    explanation: 'A symbolic link is a small file that points to another path. Programs open current.txt and get whichever version the link points to.',
    breakdown: [['ln -s target name', 'create a symbolic link'], ['readlink', 'print where a link points'], ['realpath', 'the full path with every link resolved'], ['basename path .gz', 'the last part of a path, without the suffix'], ['dirname', 'everything before the last part']],
  },
  {
    id: 'sh-files-6', title: 'Copy, move, rename', topic: 'Files', difficulty: 'beginner',
    text: `mkdir -p ~/scratch/copies && cd ~/scratch/copies
echo "draft" > notes.txt
cp notes.txt notes.bak
mv -n notes.txt final.txt
cp -r . ../copies-backup
ls -l`,
    explanation: 'cp copies, mv moves or renames. With -n, mv refuses to replace a file that already exists.',
    breakdown: [['cp notes.txt notes.bak', 'copy to a new name'], ['mv -n', 'move, but never overwrite'], ['cp -r', 'copy a folder with everything in it']],
  },
  {
    id: 'sh-files-7', title: 'Compare two versions', topic: 'Files', difficulty: 'intermediate',
    text: `mkdir -p ~/scratch/diff && cd ~/scratch/diff
printf '%s\\n' red green blue > a.txt
printf '%s\\n' red teal blue > b.txt
diff -u a.txt b.txt
cmp a.txt b.txt
sha256sum a.txt b.txt`,
    explanation: 'diff shows which lines changed, cmp finds the first differing byte, and a checksum tells you whether two files are identical without reading them.',
    breakdown: [['printf \'%s\\n\'', 'print each argument on its own line'], ['diff -u', 'unified format, as in Git'], ['sha256sum', 'a fingerprint of the content']],
  },
  {
    id: 'sh-files-8', title: 'Find and act on files', topic: 'Files', difficulty: 'advanced',
    text: `mkdir -p ~/scratch/logs && cd ~/scratch/logs
touch -d "40 days ago" old.log
touch new.log
find . -name "*.log" -mtime +30 -print
find . -name "*.log" -size -1k -exec ls -l {} +
find . -type f -newer old.log -printf "%TY-%Tm-%Td %p\\n"`,
    explanation: 'find walks a folder and tests every file. Print the matches first, and only add an action once the list is right.',
    breakdown: [['touch -d "40 days ago"', 'create a file with an older date (GNU touch)'], ['-mtime +30', 'changed more than 30 days ago'], ['-exec ls -l {} +', 'run ls once with all the matches'], ['-newer old.log', 'changed after that file'], ['-printf', 'choose what to print (GNU find)']],
  },

  // Text processing
  {
    id: 'sh-text-1', title: 'grep basics', topic: 'Text processing', difficulty: 'beginner',
    text: `grep "error" app.log
grep -i "timeout" app.log
grep -n "TODO" *.py
grep -rn --include="*.js" "fetch(" src/
grep -v "^#" config.ini`,
    explanation: 'grep prints the lines that match a pattern. Add -i to ignore case, -n for line numbers, -r to search a directory, and -v to invert the match.',
    breakdown: [['-i', 'case-insensitive'], ['-n', 'show line numbers'], ['-rn --include="*.js"', 'recursive, only JavaScript files'], ['-v "^#"', 'lines that do not start with #']],
  },
  {
    id: 'sh-text-2', title: 'Counting with sort and uniq', topic: 'Text processing', difficulty: 'intermediate',
    text: `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -n 10
grep -oE "[0-9]{3} [0-9]+$" access.log | cut -d' ' -f1 | sort | uniq -c
tr '[:upper:]' '[:lower:]' < words.txt | sort -u > vocabulary.txt`,
    explanation: 'The classic counting pipeline: extract a field, sort so equal lines are adjacent, count them with uniq -c, then sort by count.',
    breakdown: [["cut -d' ' -f1", 'first space-separated field (the client IP)'], ['sort | uniq -c', 'count identical lines'], ['sort -rn', 'numeric, descending'], ['grep -oE', 'print only the matching part, extended regex'], ["tr '[:upper:]' '[:lower:]'", 'lowercase everything']],
  },
  {
    id: 'sh-text-3', title: 'sed substitutions', topic: 'Text processing', difficulty: 'intermediate',
    text: `sed 's/colour/color/g' essay.txt
sed -n '10,20p' app.log
sed -E 's/([0-9]{4})-([0-9]{2})-([0-9]{2})/\\3\\/\\2\\/\\1/' dates.txt
sed -i.bak '/^\\s*$/d' notes.txt`,
    explanation: 'sed edits text as it streams by. Without -i it only prints the result, so you can check a change before applying it. -i.bak keeps a backup.',
    breakdown: [['s/old/new/g', 'replace every match on each line'], ["-n '10,20p'", 'print only lines 10 to 20'], ['\\1 \\2 \\3', 'groups captured by (...) in the pattern'], ["-i.bak '/^\\s*$/d'", 'delete blank lines in place, keeping notes.txt.bak']],
  },
  {
    id: 'sh-text-4', title: 'awk columns and totals', topic: 'Text processing', difficulty: 'advanced',
    text: `awk '{ print $1, $NF }' access.log
awk -F, 'NR > 1 { total += $3 } END { printf "%.2f\\n", total }' sales.csv
awk -F: '$3 >= 1000 { print $1 " -> " $7 }' /etc/passwd
awk '{ bytes[$1] += $10 } END { for (ip in bytes) print bytes[ip], ip }' access.log | sort -rn | head`,
    explanation: 'awk splits each line into fields ($1, $2 ... $NF) and runs your program on it. END runs once after the last line, which is where totals go.',
    breakdown: [['$NF', 'the last field'], ['-F,', 'use comma as the field separator'], ['NR > 1', 'skip the header line'], ['END { ... }', 'runs after all input'], ['bytes[$1] += $10', 'associative array: sum bytes per IP']],
  },
  {
    id: 'sh-text-5', title: 'Search and replace across a project', topic: 'Text processing', difficulty: 'expert',
    text: `grep -rlZ --include="*.py" "old_helper(" src/ \\
    | xargs -0 sed -i.bak -E 's/\\bold_helper\\(/new_helper(/g'
grep -rn "new_helper(" src/ | wc -l
find src/ -name "*.py.bak" -print0 | xargs -0 ls -l`,
    explanation: 'Rename a function everywhere it is called. -Z and -0 pass file names separated by NUL bytes, so names with spaces are safe. The .bak files let you diff before cleaning up.',
    breakdown: [['grep -rlZ', 'only file names, NUL-separated'], ['xargs -0', 'read NUL-separated arguments'], ['\\b', 'word boundary, so my_old_helper( is left alone'], ['\\(', 'a literal parenthesis in an extended regex'], ['\\ at line end', 'continue the command on the next line']],
  },
  {
    id: 'sh-text-6', title: 'cut, tr and paste', topic: 'Text processing', difficulty: 'beginner',
    text: `cut -d: -f1 /etc/passwd | head -n 5
echo "Hello World" | tr 'a-z' 'A-Z'
echo "too    many   spaces" | tr -s ' '
seq 1 6 | paste -d, - - -`,
    explanation: 'Three small tools that each do one thing: cut keeps columns, tr replaces or squeezes characters, and paste joins lines side by side.',
    breakdown: [['cut -d: -f1', 'first field, split on colons'], ["tr 'a-z' 'A-Z'", 'lower case to upper case'], ["tr -s ' '", 'squeeze repeated spaces into one'], ['paste -d, - - -', 'join every three lines with commas']],
  },
  {
    id: 'sh-text-7', title: 'Group and sum with awk', topic: 'Text processing', difficulty: 'expert',
    text: `awk -F, '
    NR == 1 { next }
    {
        total[$1] += $3
        count[$1]++
    }
    END {
        for (city in total)
            printf "%-10s %8.2f %4d\\n", city, total[city] / count[city], count[city]
    }
' sales.csv | sort -k2,2nr`,
    explanation: 'A GROUP BY in one awk program: arrays indexed by the first column collect a sum and a count, and END prints one average per city, sorted from high to low.',
    breakdown: [['-F,', 'fields are separated by commas'], ['NR == 1 { next }', 'skip the header line'], ['total[$1] += $3', 'add column 3 to the sum for this city'], ['END { ... }', 'runs once, after the last line'], ['%-10s %8.2f', 'left-aligned text, number with two decimals'], ['sort -k2,2nr', 'by column 2, numeric, largest first']],
  },
  {
    id: 'sh-text-8', title: 'Look at the edges of a file', topic: 'Text processing', difficulty: 'beginner',
    text: `head -n 5 /etc/passwd
tail -n 5 /etc/passwd
wc -l /etc/passwd
nl /etc/hosts
sort /etc/passwd | head -n 3`,
    explanation: 'These commands only read, so they are a safe way to get to know a file before you change anything.',
    breakdown: [['head -n 5', 'the first five lines'], ['tail -n 5', 'the last five lines'], ['wc -l', 'count lines'], ['nl', 'number the lines']],
  },
  {
    id: 'sh-text-9', title: 'Extract with regular expressions', topic: 'Text processing', difficulty: 'intermediate',
    text: `echo "Call 555-0134 or 555-0199 today" | grep -oE "[0-9]{3}-[0-9]{4}"
echo "user=ana id=42 role=admin" | grep -oP "id=\\K[0-9]+"
echo "2026-03-14" | sed -E "s/([0-9]+)-([0-9]+)-([0-9]+)/\\3.\\2.\\1/"`,
    explanation: 'grep -o prints only the part that matches instead of the whole line. sed can put captured groups back in another order.',
    breakdown: [['-oE', 'only the match, extended syntax'], ['[0-9]{3}', 'exactly three digits'], ['\\K', 'forget what was matched so far (needs -P)'], ['\\3.\\2.\\1', 'the groups in reverse order']],
  },
  {
    id: 'sh-text-10', title: 'Join two files', topic: 'Text processing', difficulty: 'advanced',
    text: `mkdir -p ~/scratch/join && cd ~/scratch/join
printf '1 Ana\\n2 Ben\\n3 Cleo\\n' > people.txt
printf '1 Tunis\\n3 Paris\\n4 Rome\\n' > cities.txt
join people.txt cities.txt
join -a 1 -e "unknown" -o 0,1.2,2.2 people.txt cities.txt
comm -12 <(cut -d" " -f1 people.txt) <(cut -d" " -f1 cities.txt)`,
    explanation: 'join matches lines that share a key, like a database join. Both files must be sorted on that key.',
    breakdown: [['join people.txt cities.txt', 'keep only ids found in both files'], ['-a 1', 'also keep unmatched lines of file 1'], ['-e "unknown"', 'text for a missing value'], ['-o 0,1.2,2.2', 'key, then field 2 of each file'], ['comm -12', 'lines common to both inputs']],
  },

  // Pipes & redirection
  {
    id: 'sh-pipe-1', title: 'Redirecting output', topic: 'Pipes & redirection', difficulty: 'beginner',
    text: `ls -l > listing.txt
date >> listing.txt
ls /nonexistent 2> errors.txt
ls ~ /nonexistent > all.txt 2>&1
sort < names.txt`,
    explanation: '> writes standard output to a file (replacing it), >> appends, 2> redirects errors, and 2>&1 sends errors wherever output is going.',
    breakdown: [['>', 'overwrite'], ['>>', 'append'], ['2>', 'redirect standard error'], ['> all.txt 2>&1', 'both streams into one file; order matters'], ['< names.txt', 'read standard input from a file']],
  },
  {
    id: 'sh-pipe-2', title: 'Building pipelines', topic: 'Pipes & redirection', difficulty: 'intermediate',
    text: `ps aux | grep -v grep | grep python
history | awk '{ print $2 }' | sort | uniq -c | sort -rn | head
cat *.log | grep -c "WARN"
ls -1 | tee files.txt | wc -l`,
    explanation: 'A pipe connects one command\'s output to the next one\'s input. tee copies the stream to a file and passes it along unchanged.',
    breakdown: [['|', 'pipe stdout into the next command'], ['grep -v grep', 'hide the grep process itself'], ['history | awk', 'your most used commands'], ['grep -c', 'count matching lines'], ['tee files.txt', 'save a copy and continue the pipeline']],
  },
  {
    id: 'sh-pipe-3', title: 'Here documents and process substitution', topic: 'Pipes & redirection', difficulty: 'advanced',
    text: `cat > config.env <<'EOF'
APP_ENV=development
LOG_LEVEL=debug
EOF
diff <(sort old.txt) <(sort new.txt)
wc -l <<< "one line of input"
comm -13 <(sort -u before.txt) <(sort -u after.txt) > added.txt`,
    explanation: 'A here document feeds several lines to a command. Quoting EOF stops variable expansion. <(...) lets you use a command\'s output where a file name is expected.',
    breakdown: [["<<'EOF' ... EOF", 'here document, taken literally'], ['<(sort old.txt)', 'process substitution: a temporary file-like path'], ['<<<', 'here string: one line as input'], ['comm -13', 'lines only in the second file (what was added)']],
  },
  {
    id: 'sh-pipe-4', title: 'Exit codes and chaining', topic: 'Pipes & redirection', difficulty: 'advanced',
    text: `mkdir -p build && cd build && echo "ready"
grep -q "DONE" status.txt || echo "not finished yet"
make test; echo "exit code: $?"
set -o pipefail
curl -fsS https://example.com/health | grep -q ok && echo healthy`,
    explanation: '&& runs the next command only on success, || only on failure, and ; always. With pipefail, a pipeline fails if any command in it fails, not just the last.',
    breakdown: [['&&', 'run next only if the previous succeeded'], ['||', 'run next only if it failed'], ['$?', 'exit code of the last command (0 = success)'], ['set -o pipefail', 'pipelines report the first failure'], ['curl -fsS', 'fail on HTTP errors, quiet, but still show errors']],
  },
  {
    id: 'sh-pipe-5', title: 'xargs and tee', topic: 'Pipes & redirection', difficulty: 'intermediate',
    text: `find . -name "*.md" -print0 | xargs -0 wc -w
find . -type f -print0 | xargs -0 -n 1 basename | sort | tee ~/scratch/names.txt | wc -l
printf '%s\\n' one two three | xargs -I{} echo "item: {}"`,
    explanation: 'xargs turns lines of input into arguments for another command. With -print0 and -0, names are separated by a null byte, so spaces in file names are safe. tee saves a copy and passes the text on.',
    breakdown: [['-print0 | xargs -0', 'null-separated names, safe with spaces'], ['-n 1', 'run the command once per item'], ['tee ~/scratch/names.txt', 'write to the file and to the next command'], ['-I{}', 'put each item where {} appears']],
  },
  {
    id: 'sh-pipe-6', title: 'Your first pipe', topic: 'Pipes & redirection', difficulty: 'beginner',
    text: `ls /etc | wc -l
ls /etc | sort -r | head -n 5
echo "one two three" | wc -w
cat /etc/hosts | grep localhost`,
    explanation: 'A pipe sends what one command prints into the next one. Small tools joined this way replace many big ones.',
    breakdown: [['ls /etc | wc -l', 'count the entries in /etc'], ['sort -r', 'reverse order'], ['wc -w', 'count words']],
  },
  {
    id: 'sh-pipe-7', title: 'Find the longest words', topic: 'Pipes & redirection', difficulty: 'intermediate',
    text: `printf 'the quick brown fox jumps over the lazy dog\\n' \\
    | tr ' ' '\\n' \\
    | awk '{ print length($0), $0 }' \\
    | sort -k1,1nr -k2,2 \\
    | uniq \\
    | head -n 3`,
    explanation: 'A backslash at the end of a line continues the command. Put the sort key in front, sort on it, then keep what you need.',
    breakdown: [['tr \' \' \'\\n\'', 'one word per line'], ['length($0)', 'length of the whole line'], ['-k1,1nr', 'field 1, as numbers, largest first'], ['-k2,2', 'then alphabetically by field 2']],
  },

  // System
  {
    id: 'sh-sys-1', title: 'What is running?', topic: 'System', difficulty: 'beginner',
    text: `uptime
free -h
ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head -n 8
top -b -n 1 | head -n 15`,
    explanation: 'Quick health check: load averages, memory, and the processes using the most CPU. top -b prints once instead of taking over the terminal.',
    breakdown: [['uptime', 'how long the machine has run, plus load averages'], ['free -h', 'memory in human-readable units'], ['ps -eo ... --sort=-%cpu', 'custom columns, highest CPU first'], ['top -b -n 1', 'one snapshot in batch mode']],
  },
  {
    id: 'sh-sys-2', title: 'Services and logs', topic: 'System', difficulty: 'intermediate',
    text: `systemctl status ssh --no-pager
systemctl list-units --type=service --state=failed
journalctl -u nginx --since "1 hour ago" --no-pager
journalctl -p err -b | tail -n 20`,
    explanation: 'Read-only systemd commands: check a service, list failed ones, and read logs filtered by unit, time or priority.',
    breakdown: [['systemctl status', 'state and recent log lines of a service'], ['--state=failed', 'only units that failed'], ['journalctl -u nginx', 'logs of one unit'], ['--since "1 hour ago"', 'relative time filter'], ['-p err -b', 'errors since the last boot']],
  },
  {
    id: 'sh-sys-3', title: 'Network and ports', topic: 'System', difficulty: 'advanced',
    text: `ip -brief address
ss -tulpn | grep LISTEN
curl -sI https://example.com | head -n 5
dig +short example.com A
ping -c 3 1.1.1.1`,
    explanation: 'Inspect interfaces, see which programs listen on which ports, check an HTTP response header, resolve a name and test reachability.',
    breakdown: [['ip -brief address', 'one line per interface'], ['ss -tulpn', 'TCP/UDP listening sockets with process names'], ['curl -sI', 'fetch only the headers'], ['dig +short', 'just the answer records'], ['ping -c 3', 'stop after 3 packets']],
  },
  {
    id: 'sh-sys-4', title: 'Disk and file usage report', topic: 'System', difficulty: 'expert',
    text: `sudo du -xh --max-depth=1 /var 2>/dev/null | sort -rh | head -n 10
find /var/log -type f -name "*.log" -size +50M -printf "%s\\t%p\\n" \\
    | sort -rn | awk -F'\\t' '{ printf "%8.1f MB  %s\\n", $1 / 1048576, $2 }'
lsof +L1 2>/dev/null | awk 'NR > 1 { print $2, $1, $NF }' | sort -u`,
    explanation: 'Find what fills a disk without deleting anything. lsof +L1 lists files that were deleted but are still held open, a common cause of "full disk, but du shows little".',
    breakdown: [['du -x', 'stay on one filesystem'], ['2>/dev/null', 'hide permission errors'], ['-printf "%s\\t%p\\n"', 'size in bytes, a tab, then the path'], ['$1 / 1048576', 'bytes to MiB'], ['lsof +L1', 'open files with a link count below 1 (deleted)']],
  },
  {
    id: 'sh-sys-5', title: 'Which machine is this?', topic: 'System', difficulty: 'beginner',
    text: `uname -sr
hostname
uptime
free -h
nproc
echo "$SHELL"`,
    explanation: 'A quick look at an unfamiliar machine: the kernel, its name, how long it has been up, the memory, the number of processors and your shell.',
    breakdown: [['uname -sr', 'system name and kernel release'], ['uptime', 'time since boot and load averages'], ['free -h', 'memory in readable units'], ['nproc', 'number of available processors'], ['$SHELL', 'your login shell']],
  },
  {
    id: 'sh-sys-6', title: 'How long has it been up?', topic: 'System', difficulty: 'beginner',
    text: `uptime
free -h
df -h /
who
date`,
    explanation: 'A quick health check: how busy the machine is, how much memory and disk are free, and who is logged in.',
    breakdown: [['uptime', 'time since boot and the load average'], ['free -h', 'memory in readable units'], ['df -h /', 'space left on the main disk']],
  },
  {
    id: 'sh-sys-7', title: 'Jobs in the background', topic: 'System', difficulty: 'intermediate',
    text: `sleep 60 &
jobs
pid=$!
ps -o pid,etime,cmd -p "$pid"
kill "$pid"
wait "$pid" 2> /dev/null
echo "sleep ended with status $?"`,
    explanation: 'An ampersand starts a command in the background. $! remembers its process id, so you can look at it or stop it later.',
    breakdown: [['sleep 60 &', 'run in the background'], ['$!', 'process id of the last background command'], ['etime', 'how long it has been running'], ['kill', 'ask it to stop'], ['wait', 'collect its exit status']],
  },
  {
    id: 'sh-sys-8', title: 'What uses the memory?', topic: 'System', difficulty: 'advanced',
    text: `ps -eo user,pid,rss,comm --sort=-rss | head -n 10
ps -eo user=,rss= | awk '{ sum[$1] += $2 }
    END { for (u in sum) printf "%-12s %8.1f MB\\n", u, sum[u] / 1024 }' | sort -k2,2nr
grep -E "^(MemTotal|MemAvailable|SwapFree)" /proc/meminfo`,
    explanation: 'rss is the memory a process holds in RAM, in kilobytes. Shared libraries are counted once per process, so the totals are a little too high.',
    breakdown: [['--sort=-rss', 'largest first'], ['user=,rss=', 'an empty heading hides the title line'], ['sum[$1] += $2', 'add up memory per user'], ['%-12s %8.1f', 'left-aligned text, then a number with one decimal'], ['/proc/meminfo', 'memory figures from the kernel']],
  },

  // Scripting
  {
    id: 'sh-script-1', title: 'Loops', topic: 'Scripting', difficulty: 'beginner',
    text: `for f in *.txt; do
    echo "$f has $(wc -l < "$f") lines"
done

for i in {1..5}; do
    echo "step $i"
done`,
    explanation: 'for loops over words: file names from a glob, or numbers from a brace range. Quote "$f" so names with spaces stay one word.',
    breakdown: [['for f in *.txt', 'one iteration per matching file'], ['$(wc -l < "$f")', 'line count without the file name'], ['{1..5}', 'brace range 1 2 3 4 5'], ['do ... done', 'the loop body']],
  },
  {
    id: 'sh-script-2', title: 'Conditions', topic: 'Scripting', difficulty: 'intermediate',
    text: `file="config.env"
if [[ -f "$file" ]]; then
    echo "$file exists"
elif [[ -d "$file" ]]; then
    echo "$file is a directory"
else
    echo "creating $file"
    touch "$file"
fi

count=$(ls | wc -l)
if (( count > 10 )); then
    echo "more than ten entries here"
fi`,
    explanation: '[[ ... ]] tests files and strings; (( ... )) does integer arithmetic and comparisons. Always quote variables inside [[ ]] for consistency.',
    breakdown: [['[[ -f "$file" ]]', 'true if a regular file exists'], ['-d', 'true if a directory exists'], ['elif / else / fi', 'more branches, then close the if'], ['(( count > 10 ))', 'arithmetic comparison']],
  },
  {
    id: 'sh-script-3', title: 'Functions and arguments', topic: 'Scripting', difficulty: 'advanced',
    text: `#!/usr/bin/env bash
set -euo pipefail

usage() {
    echo "usage: $(basename "$0") <directory> [extension]" >&2
    exit 1
}

count_files() {
    local dir="$1"
    local ext="\${2:-txt}"
    find "$dir" -type f -name "*.$ext" | wc -l
}

[[ $# -ge 1 ]] || usage
echo "$(count_files "$@") files found"`,
    explanation: 'A small, safe script: strict mode stops on errors and unset variables, local keeps variables inside the function, and ${2:-txt} gives a default value.',
    breakdown: [['#!/usr/bin/env bash', 'run with bash from PATH'], ['set -euo pipefail', 'exit on error, on unset variables, and on pipeline failures'], ['>&2', 'print to standard error'], ['local', 'function-scoped variable'], ['${2:-txt}', 'second argument, or "txt" if missing'], ['$# / "$@"', 'argument count / all arguments, each quoted']],
  },
  {
    id: 'sh-script-4', title: 'Reading input line by line', topic: 'Scripting', difficulty: 'advanced',
    text: `while IFS=, read -r name email role; do
    [[ "$name" == "name" ]] && continue
    case "$role" in
        admin)  echo "ADMIN  $name <$email>" ;;
        editor) echo "EDITOR $name" ;;
        *)      echo "other  $name ($role)" ;;
    esac
done < users.csv`,
    explanation: 'The safe way to read a file line by line: IFS sets the field separator for read, and -r keeps backslashes. case matches patterns, with * as the fallback.',
    breakdown: [['IFS=,', 'split each line on commas'], ['read -r', 'do not treat backslashes as escapes'], ['&& continue', 'skip the header row'], ['case ... esac', 'pattern matching on a value'], [';;', 'end of a case branch'], ['done < users.csv', 'the loop reads from the file']],
  },
  {
    id: 'sh-script-5', title: 'Backup script with checks', topic: 'Scripting', difficulty: 'expert',
    text: `#!/usr/bin/env bash
set -euo pipefail

readonly SRC="\${1:?usage: backup.sh <source-dir>}"
readonly DEST="\${HOME}/scratch/backups"
readonly STAMP="$(date +%Y%m%d-%H%M%S)"
readonly ARCHIVE="\${DEST}/$(basename "$SRC")-\${STAMP}.tar.gz"

log() { printf '[%s] %s\\n' "$(date +%T)" "$*"; }

cleanup() {
    local code=$?
    (( code == 0 )) || log "backup failed with exit code $code"
}
trap cleanup EXIT

[[ -d "$SRC" ]] || { log "not a directory: $SRC"; exit 1; }
mkdir -p "$DEST"

log "archiving $SRC"
tar -czf "$ARCHIVE" -C "$(dirname "$SRC")" "$(basename "$SRC")"

size=$(du -h "$ARCHIVE" | cut -f1)
log "wrote $ARCHIVE ($size)"

mapfile -t old < <(ls -1t "$DEST"/*.tar.gz | tail -n +8)
(( \${#old[@]} == 0 )) || log "\${#old[@]} older archives could be pruned"`,
    explanation: 'A production-style script that only creates files. ${1:?msg} stops with a message when the argument is missing, trap runs cleanup on every exit, and mapfile reads lines into an array.',
    breakdown: [['readonly', 'constants that cannot be reassigned'], ['${1:?usage...}', 'required argument with an error message'], ['$*', 'all arguments as one string'], ['trap cleanup EXIT', 'run cleanup whenever the script exits'], ['{ ...; exit 1; }', 'group commands without a subshell'], ['mapfile -t old < <(...)', 'read lines into the array old'], ['tail -n +8', 'everything from line 8 on: archives beyond the newest 7'], ['${#old[@]}', 'number of array elements']],
  },
  {
    id: 'sh-script-6', title: 'Arrays', topic: 'Scripting', difficulty: 'intermediate',
    text: `langs=(python go rust)
langs+=(bash)
echo "first: \${langs[0]}, count: \${#langs[@]}"

for lang in "\${langs[@]}"; do
    echo "- \${lang^}"
done

declare -A year=([python]=1991 [go]=2009 [rust]=2015)
for lang in "\${!year[@]}"; do
    echo "$lang appeared in \${year[$lang]}"
done | sort`,
    explanation: 'Bash has numbered arrays and, with declare -A, arrays indexed by text. Quote "${langs[@]}" so an item that contains spaces stays in one piece.',
    breakdown: [['langs+=(bash)', 'append an item'], ['${#langs[@]}', 'number of items'], ['"${langs[@]}"', 'every item, each quoted'], ['${lang^}', 'first letter in upper case'], ['declare -A', 'associative array: keys are text'], ['"${!year[@]}"', 'the keys instead of the values']],
  },
  {
    id: 'sh-script-7', title: 'Parsing options', topic: 'Scripting', difficulty: 'expert',
    text: `#!/usr/bin/env bash
set -euo pipefail

verbose=0
count=10
usage() { echo "usage: \${0##*/} [-v] [-n count] file..." >&2; exit 2; }

while getopts ":vn:h" opt; do
    case "$opt" in
        v) verbose=1 ;;
        n) count="$OPTARG" ;;
        *) usage ;;
    esac
done
shift $((OPTIND - 1))

[[ "$count" =~ ^[0-9]+$ ]] || usage
(( $# > 0 )) || usage

for file in "$@"; do
    [[ -r "$file" ]] || { echo "cannot read $file" >&2; continue; }
    (( verbose == 0 )) || echo "== $file"
    head -n "$count" -- "$file"
done`,
    explanation: 'getopts reads short options one at a time. A letter followed by a colon takes a value, which arrives in OPTARG. shift then drops the options, so only the file names are left.',
    breakdown: [['${0##*/}', 'the script name without its folder'], ['getopts ":vn:h"', '-v and -h are flags, -n takes a value'], ['$OPTARG', 'value given to the current option'], ['shift $((OPTIND - 1))', 'remove the options already read'], ['=~ ^[0-9]+$', 'regular expression test: digits only'], ['--', 'end of options, so a file named -x is safe']],
  },
  {
    id: 'sh-script-8', title: 'Say hello', topic: 'Scripting', difficulty: 'beginner',
    text: `#!/usr/bin/env bash
name="\${1:-world}"
hour=$(date +%H)

if (( 10#$hour < 12 )); then
    echo "Good morning, $name!"
else
    echo "Hello, $name!"
fi`,
    explanation: 'The first argument is the name, with a default when it is missing. The hour can start with a zero, so the script says it is a decimal number.',
    breakdown: [['${1:-world}', 'first argument, or "world"'], ['$(date +%H)', 'the output of a command'], ['10#$hour', 'read 08 as decimal, not octal']],
  },
  {
    id: 'sh-script-9', title: 'Retry until it works', topic: 'Scripting', difficulty: 'advanced',
    text: `#!/usr/bin/env bash
retry() {
    local tries=$1 delay=1 n
    shift
    for (( n = 1; n <= tries; n++ )); do
        "$@" && return 0
        echo "attempt $n of $tries failed" >&2
        (( n < tries )) && sleep "$delay"
        (( delay *= 2 ))
    done
    return 1
}

retry 3 test -d "$HOME" && echo "ready"`,
    explanation: 'The function runs any command you give it, and waits twice as long after each failure so a struggling service gets time to recover.',
    breakdown: [['local', 'variables that exist only in the function'], ['"$@"', 'the command and its arguments, unchanged'], ['>&2', 'messages go to the error output'], ['(( delay *= 2 ))', 'wait 1, 2, 4... seconds']],
  },
  {
    id: 'sh-script-10', title: 'Clean up with trap', topic: 'Scripting', difficulty: 'expert',
    text: `#!/usr/bin/env bash
set -euo pipefail

work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
trap 'echo "failed on line $LINENO" >&2' ERR

declare -A seen=()
while IFS=: read -r user _ uid _ _ home shell; do
    [[ -n "\${seen[$shell]:-}" ]] || seen[$shell]=0
    seen[$shell]=$(( seen[$shell] + 1 ))
    printf '%s\\t%s\\t%s\\n' "$uid" "$user" "$home" >> "$work/users.tsv"
done < /etc/passwd

sort -n "$work/users.tsv" | head -n 5
for shell in "\${!seen[@]}"; do
    printf '%4d  %s\\n' "\${seen[$shell]}" "$shell"
done | sort -rn`,
    explanation: 'A trap on EXIT runs however the script ends, so the temporary folder never stays behind. The associative array counts how many accounts use each shell.',
    breakdown: [['mktemp -d', 'a new, private temporary folder'], ['trap \'rm -rf -- "$work"\' EXIT', 'run this when the script ends'], ['ERR', 'run this when a command fails'], ['declare -A', 'an array indexed by text'], ['IFS=: read -r', 'split each line on colons'], ['"${!seen[@]}"', 'the keys of the array']],
  },
]

export const shellById = (id: string) => SHELL.find((e) => e.id === id)
