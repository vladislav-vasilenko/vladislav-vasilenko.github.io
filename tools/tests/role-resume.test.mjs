import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const cv = require('../../content/en/cv.json');
const href = 'https://example.org/?print=true&lang=en&role=animatronics';

function load(name) {
  const base = new URL('../../src/features/', import.meta.url);
  if (name.endsWith('.json')) return {default:JSON.parse(fs.readFileSync(new URL(name,base),'utf8'))};
  const source = fs.readFileSync(new URL(name+'.ts',base),'utf8');
  const code = ts.transpileModule(source,{compilerOptions:{
    module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022,
  }}).outputText;
  const context = vm.createContext({exports:{}, URL, location:{href}, require:load});
  vm.runInContext(code,context);
  return context.exports;
}

const {printRole,roleResume,renderRoleResume} = load('roleResume');
const {rolePDFDefinition} = load('roleResumePdf');
const role = printRole(new URL(href).searchParams);

test('only an exact role in print mode selects the English specialisation', () => {
  for (const query of ['','role=animatronics','print=false&role=animatronics','print=true',
    'print=true&role=','print=true&role=other','print=true&role=constructor','print=true&role=Animatronics']) {
    assert.equal(printRole(new URLSearchParams(query)),undefined);
  }
  assert.ok(role);
  assert.equal(printRole(new URLSearchParams('print=true&lang=ru&role=animatronics')),role);
});

test('tailored content shares contact facts and print controls without modifying the original CV', () => {
  const original = JSON.stringify(cv);
  const doc = roleResume(role,cv);
  const html = renderRoleResume(doc);
  assert.equal(JSON.stringify(cv),original);
  assert.ok(html.includes('mailto:'+cv.contact.email));
  assert.match(html,/data-print-document/);
  assert.match(html,/data-download-resume/);
  assert.doesNotMatch(html,/<img|hreflang|role=animatronics|primary HH resume|<select/);
  const [,first,second] = html.split('<div class="role-page">');
  assert.match(first,/1 μs/);
  assert.match(first,/Wētā Workshop/);
  assert.match(second,/VIOFS/);
  assert.equal(doc.recent.length + doc.earlier.length,12);
  for (const project of doc.projects) assert.ok(second.includes(project.url));
});

test('Save PDF renders two A4 pages without an image or the print toolbar', async () => {
  const doc = roleResume(role,cv);
  assert.equal(doc.filename,'Vladislav_Vasilenko_Software_Engineer_Weta_Workshop.pdf');
  const definition = rolePDFDefinition(doc);
  assert.equal(definition.pageSize,'A4');
  const json = JSON.stringify(definition);
  assert.doesNotMatch(json,/"image":|Save PDF|Print controls/);
  for (const item of [...doc.links,...doc.projects]) assert.ok(json.includes(item.url));
  const pdf = require('pdfmake/build/pdfmake');
  pdf.addVirtualFileSystem(require('pdfmake/build/vfs_fonts'));
  const buffer = await pdf.createPdf(definition).getBuffer();
  assert.equal((buffer.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,2);
});
