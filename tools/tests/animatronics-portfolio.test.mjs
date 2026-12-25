import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source=fs.readFileSync(new URL('../../src/animatronics/dynamics.ts',import.meta.url),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const context=vm.createContext({exports:{}});
vm.runInContext(code,context);
const {step}=context.exports;
const axis=()=>({position:0,velocity:0});

test('motion lab agrees with the analytical critically damped step response',()=>{
  const joint=axis();
  for(let i=1;i<=240;i++){
    step(joint,1,1/240,1,1);
    const t=2*Math.PI*i/240;
    assert.ok(Math.abs(joint.position-(1-(1+t)*Math.exp(-t)))<.011);
    assert.ok(joint.position<=1);
  }
});

test('owl and lab share stable dynamics across display rates and both directions',()=>{
  const reference=axis();
  step(reference,35,.25,2.1,.8);
  for(const fps of [20,30,60,120,144]){
    const joint=axis();
    for(let i=0;i<Math.floor(fps/4);i++) step(joint,-35,1/fps,2.1,.8);
    step(joint,-35,.25-Math.floor(fps/4)/fps,2.1,.8);
    assert.ok(Math.abs(joint.position+reference.position)<.2);
  }
  for(const f of [.5,4])for(const d of [.1,1.5]){
    const joint=axis();
    for(let i=0;i<480;i++){
      step(joint,55,1/240,f,d);
      assert.ok(Math.abs(joint.position)<100);
    }
  }
});
