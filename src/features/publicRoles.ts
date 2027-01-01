import generative from '../../content/roles/ru/generative-ai.json';
import inference from '../../content/roles/ru/inference.json';
import vision from '../../content/roles/ru/vision-data.json';
import agents from '../../content/roles/ru/agents.json';
import entries from '../../content/roles/ru/entries.json';
import {assembleRole,type Recipe} from './roleBlocks';
import {specializations,type Specialization} from './roleMenu';

const recipes:Record<Specialization,Recipe>={'generative-ai':generative,inference,'vision-data':vision,agents};
const blocks=import.meta.glob<string>('/content/roles/ru/blocks/*.md',{eager:true,query:'?raw',import:'default'});

export function specializedResume(query:URLSearchParams) {
  if(query.get('print')!=='true')return;
  const item=specializations.find(r=>r.id===query.get('role'));
  return item && assembleRole(recipes[item.id],entries,blocks);
}
