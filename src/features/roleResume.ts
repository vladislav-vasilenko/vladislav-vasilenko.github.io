import animatronics from '../../content/roles/animatronics.json';
import type {CVContent} from '../i18n';
import {escapeText as escape} from './hhExperience';
import {printToolbar} from './printResume';

type Job = {company:string; role:string; period:string; bullets:string[]};
type Project = {name:string; url:string; bullets:string[]};
interface RoleContent {
  filename:string;
  title:string;
  relocation:string;
  educationYears:string[];
  summary:string;
  skills:Record<string,string>;
  highlights:string[];
  recent:Job[];
  earlier:Job[];
  projects:Project[];
}

const roles = new Map<string,RoleContent>([['animatronics', animatronics]]);

export function printRole(query:URLSearchParams) {
  return query.get('print') === 'true' ? roles.get(query.get('role') ?? '') : undefined;
}

// Only shared biographical facts come from the English CV. HH updates never replace the tailored copy.
export function roleResume(role:RoleContent, cv:CVContent) {
  const links = [
    {label:cv.contact.email, url:'mailto:' + cv.contact.email},
    {label:'GitHub', url:'https://github.com/vladislav-vasilenko'},
    {label:'LinkedIn', url:'https://linkedin.com/in/tech'},
    {label:'Portfolio', url:'https://vladislav-vasilenko.github.io/'},
  ];
  const education = cv.education
    .filter(item => role.educationYears.includes(item.year));
  return {...role, name:cv.name, links, education, languages:cv.languages?.join(' · ')};
}

export type RoleResume = ReturnType<typeof roleResume>;

export function renderRoleResume(doc:RoleResume):string {
  const link = (label:string, url:string) => `<a href="${escape(url)}">${escape(label)}</a>`;
  const bullets = (lines:string[]) => '<ul>' + lines.map(line => `<li>${escape(line)}</li>`).join('') + '</ul>';
  const job = (item:Job) => `<article>
    <h3>${escape(item.company)} <span>${escape(item.period)}</span></h3>
    <p class="role-position">${escape(item.role)}</p>${bullets(item.bullets)}
  </article>`;
  return `${printToolbar('en',true)}
    <main class="role-resume" lang="en">
      <div class="role-page">
        <header>
          <h1>${escape(doc.name)}</h1>
          <p class="role-title">${escape(doc.title)}</p>
          <p>${doc.links.map(item => link(item.label,item.url)).join(' · ')}</p>
          <p>${escape(doc.relocation)}</p>
        </header>
        <p class="role-summary">${escape(doc.summary)}</p>
        <h2>Core technical skills</h2>
        ${Object.entries(doc.skills).map(([skill,items]) => `<p><strong>${escape(skill)}</strong> · ${escape(items)}</p>`).join('')}
        <h2>Selected engineering highlights</h2>
        ${bullets(doc.highlights)}
        <h2>Professional experience</h2>
        ${doc.recent.map(job).join('')}
      </div>
      <div class="role-page">
        <h2>Earlier experience</h2>
        ${doc.earlier.map(job).join('')}
        <h2>Selected open-source projects</h2>
        ${doc.projects.map(item => `<article><h3>${link(item.name,item.url)}</h3>${bullets(item.bullets)}</article>`).join('')}
        <h2>Education and languages</h2>
        ${doc.education.map(line => `<p><strong>${escape(line.institution)}</strong> · ${escape(line.year)}<br>${escape(line.program)}</p>`).join('')}
        ${doc.languages ? `<p><strong>Languages</strong> · ${escape(doc.languages)}</p>` : ''}
      </div>
    </main>`;
}
