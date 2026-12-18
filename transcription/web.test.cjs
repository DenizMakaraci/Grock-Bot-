// Minimal DOM stand-in for the editor and download handlers.
const assert = require('node:assert/strict');
const elements = {};
let blob, download;
global.document = {
  getElementById(id) { return elements[id] ??= {files: []}; },
  createElement() { return {click() { download = this.download; }}; }
};
global.fetch = async () => ({
  ok: true, json: async () => ({transcript: 'Example', skill: 'Draft'})
});
URL.createObjectURL = data => { blob = data; return 'blob:mock'; };
global.setTimeout = () => {};
require('./web/app.js');
(async () => {
  await elements.demo.onclick();
  assert.equal(elements.transcript.value, 'Example');
  elements.skill.value = 'Edited';
  elements.saveSkill.onclick();
  assert.equal(download, 'SKILL.md');
  assert.equal(await blob.text(), 'Edited');
  console.log('Editor and export passed');
})();
