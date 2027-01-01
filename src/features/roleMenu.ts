import type {Lang} from '../i18n';

export const specializations = [
  {id:'generative-ai',ru:'Генерация изображений и видео',en:'Image & video generation'},
  {id:'inference',ru:'Оптимизация инференса',en:'Inference optimization'},
  {id:'vision-data',ru:'Компьютерное зрение и данные',en:'Computer vision & data'},
  {id:'agents',ru:'LLM и AI-агенты',en:'LLMs & AI agents'},
] as const;

export type Specialization = typeof specializations[number]['id'];

export function roleNavigation(lang:Lang) {
  const title=lang==='ru'?'Резюме по специализациям':'Specialized résumés in Russian';
  const links=specializations.map(r=>'<a hreflang="ru" href="/?print=true&amp;role='+r.id+'">'+r[lang]+'</a>');
  return '<nav class="role-navigation" aria-label="'+title+'"><strong>'+title+'</strong><div>'+links.join('')+'</div></nav>';
}

export function addRolePicker(toolbar:Element, lang:Lang, selected:string|null) {
  const ru=lang==='ru';
  const picker=document.createElement('select');
  picker.className='role-picker';
  picker.setAttribute('aria-label',ru?'Версия резюме':'Résumé version');
  picker.add(new Option(ru?'Основное резюме':'Main résumé',''));
  for(const item of specializations) {
    picker.add(new Option(ru?item.ru:item.en+' (RU)',item.id));
    if(item.id===selected)picker.value=selected;
  }
  picker.onchange=()=>{
    const url=new URL('/',location.href);
    url.searchParams.set('print','true');
    if(picker.value)url.searchParams.set('role',picker.value);
    else url.searchParams.set('lang',lang);
    location.assign(url.href);
  };
  toolbar.querySelector('[data-print-document]')?.before(picker);
}
