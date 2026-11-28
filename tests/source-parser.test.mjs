import assert from "node:assert/strict";
import test from "node:test";
import {
  callBlocks,
  findBalanced,
  objectPropertyBlock,
  shorthandKeys,
} from "../scripts/lib/source-parser.mjs";

test("balanced blocks ignore delimiters inside strings and comments", () => {
  const block = '{ nested: { value: "}\\\"{" }, single: \'}\', template: `}` /* } */\n// }\n }';
  assert.equal(findBalanced(`prefix ${block}; trailing`, 7), block);
  assert.equal(findBalanced('(nested("ignore )"), /* ) */ next()) rest', 0, "(", ")"), '(nested("ignore )"), /* ) */ next())');
});

test("malformed blocks fail instead of accepting partial source", () => {
  assert.throws(() => findBalanced("{}", -1), /start was not found/);
  assert.throws(() => findBalanced('{ nested: { value: "}" }', 0), /unbalanced block/);
  assert.throws(() => findBalanced('{ /* } */', 0), /unbalanced block/);
});

test("object lookup honors its starting offset and reports the source path", () => {
  const source = "const example = {tools: {old}}; module.exports = {tools: {read, visit,}};";
  const block = objectPropertyBlock("entry.js", source, "tools", source.indexOf("module.exports"));
  assert.deepEqual(shorthandKeys(block), ["read", "visit"]);
  assert.deepEqual(shorthandKeys("{}"), []);
  assert.throws(() => objectPropertyBlock("entry.js", source, "missing"), /entry\.js: must define the missing object/);
});

test("call extraction preserves nested arguments and separates adjacent calls", () => {
  const source = 'register({value: nested("ignore )")}); register(second);';
  assert.deepEqual(callBlocks("server.js", source, "register"), [
    '({value: nested("ignore )")})',
    "(second)",
  ]);
  assert.throws(() => callBlocks("server.js", source, "missing"), /server\.js: must call missing/);
});
