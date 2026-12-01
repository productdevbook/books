#!/bin/sh
set -e
hamur_dir="${HAMUR_DIR:-../cati}"
if [ ! -d "$hamur_dir/packages/hamur" ]; then
  echo "No Hamur checkout at $hamur_dir; clone https://github.com/productdevbook/hamur.git there or set HAMUR_DIR" >&2
  exit 1
fi
(cd "$hamur_dir" && bun install)
for package in hamur adapter-react db fonts seo; do
  (cd "$hamur_dir/packages/$package" && bun link)
done
bun install
