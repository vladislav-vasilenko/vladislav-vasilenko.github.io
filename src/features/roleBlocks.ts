import type {RoleContent} from './roleResume';

export type Recipe = Pick<RoleContent,'filename'|'title'|'skills'|'extraLinks'|'highlightTitle'> & {
  summary:string; highlights:string; recent:string[]; earlier:string[]; projects:string[];
};
type Entries = {
  jobs:Record<string,Omit<RoleContent['recent'][number],'bullets'>>;
  projects:Record<string,Omit<RoleContent['projects'][number],'bullets'>>;
};

export function assembleRole(recipe:Recipe, entries:Entries, blocks:Record<string,string>):RoleContent {
  function block(id:string) {
    const value=blocks['/content/roles/ru/blocks/'+id+'.md']?.trim();
    if(!value)throw new Error('Missing resume block '+id);
    return value;
  }
  function bullets(id:string) {
    return block(id).split(/\r?\n/).filter(line=>line.trim()).map(line=>{
      if(!line.startsWith('- ') || !line.slice(2).trim())throw new Error('Expected bullet list in '+id);
      return line.slice(2).trim();
    });
  }
  function job(id:string) {
    const item=entries.jobs[id.split('-')[0]];
    if(!item?.company)throw new Error('Missing employer for '+id);
    return {...item,bullets:bullets(id)};
  }
  const projects=recipe.projects.map(id=>{
    const item=entries.projects[id];
    if(!item?.name || (item.url && !item.url.startsWith('https://')))throw new Error('Invalid project '+id);
    return {...item,bullets:bullets(id)};
  });
  if(recipe.extraLinks?.some(link=>!link.url.startsWith('https://')))throw new Error('Invalid resume link');
  return {...recipe, lang:'ru', relocation:'', educationYears:['2014','2024'],
    summary:block(recipe.summary), highlights:bullets(recipe.highlights),
    recent:recipe.recent.map(job), earlier:recipe.earlier.map(job), projects};
}
