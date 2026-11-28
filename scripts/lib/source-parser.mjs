import assert from "node:assert/strict";

export function findBalanced(source, start, open = "{", close = "}") {
  assert.notEqual(start, -1, "internal source-contract parser start was not found");
  let depth = 0;
  let quote = "";
  let escaped = false;
  let lineComment = false;
  let blockComment = false;

  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    const nextCharacter = source[index + 1];
    if (lineComment) {
      if (character === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (character === "*" && nextCharacter === "/") {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === "/" && nextCharacter === "/") {
      lineComment = true;
      index += 1;
      continue;
    }
    if (character === "/" && nextCharacter === "*") {
      blockComment = true;
      index += 1;
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }
    if (character === open) depth += 1;
    if (character === close) {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  assert.fail("internal source-contract parser found an unbalanced block");
}

export function objectPropertyBlock(path, source, property, from = 0) {
  const propertyPattern = new RegExp(`\\b${property}\\s*:\\s*\\{`, "g");
  propertyPattern.lastIndex = from;
  const found = propertyPattern.exec(source);
  assert.ok(found, `${path}: must define the ${property} object`);
  const open = source.indexOf("{", found.index);
  return findBalanced(source, open);
}

export function shorthandKeys(block) {
  return block
    .slice(1, -1)
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function callBlocks(path, source, functionName) {
  const blocks = [];
  const pattern = new RegExp(`\\b${functionName}\\s*\\(`, "g");
  let found;
  while ((found = pattern.exec(source))) {
    const open = source.indexOf("(", found.index);
    const block = findBalanced(source, open, "(", ")");
    blocks.push(block);
    pattern.lastIndex = open + block.length;
  }
  assert.ok(blocks.length > 0, `${path}: must call ${functionName}`);
  return blocks;
}
