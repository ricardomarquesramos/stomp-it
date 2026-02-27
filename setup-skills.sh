#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_SRC="$SCRIPT_DIR/skills"
TARGETS=(
  "$SCRIPT_DIR/.agents/skills"
  "$SCRIPT_DIR/.claude/skills"
)

if [ ! -d "$SKILLS_SRC" ]; then
  echo "Error: skills source directory not found at $SKILLS_SRC" >&2
  exit 1
fi

for target in "${TARGETS[@]}"; do
  mkdir -p "$target"
  # Each subdirectory of ./skills/ is a bundle (e.g. superpowers/)
  # Inside each bundle there is a skills/ folder with individual skills
  for bundle_dir in "$SKILLS_SRC"/*/; do
    [ -d "$bundle_dir" ] || continue
    inner_skills_dir="$bundle_dir/skills"
    [ -d "$inner_skills_dir" ] || continue
    bundle_name="$(basename "$bundle_dir")"
    for skill_dir in "$inner_skills_dir"/*/; do
      [ -d "$skill_dir" ] || continue
      skill_name="$(basename "$skill_dir")"
      link="$target/${bundle_name}-${skill_name}"
      if [ -L "$link" ]; then
        echo "Skipping $link (symlink already exists)"
      elif [ -e "$link" ]; then
        echo "Warning: $link exists and is not a symlink, skipping"
      else
        ln -s "$skill_dir" "$link"
        echo "Linked $link -> $skill_dir"
      fi
    done
  done
done

echo "Done."
