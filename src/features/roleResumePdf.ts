import type {RoleResume} from './roleResume';

export function rolePDFDefinition(doc:RoleResume) {
  const accent = '#165d74';
  const ink = '#142938';
  const heading = (text:string) => ({text, style:'section'});
  const bullets = (items:string[]) => ({ul:items, margin:[2,1,0,0], markerColor:accent});
  const jobs = (items:RoleResume['recent'], spacing:number) => items.map(item => ({
    unbreakable:true,
    margin:[0,0,0,spacing],
    stack:[
      {columns:[
        {text:item.company, style:'company'},
        {text:item.period, width:'auto', alignment:'right', color:'#445867', fontSize:10},
      ], columnGap:5},
      {text:item.role, color:'#344f60'},
      bullets(item.bullets),
    ],
  }));

  return {
    pageSize:'A4',
    pageMargins:[40,37,40,37],
    info:{title:doc.name+' — '+doc.title, author:doc.name},
    defaultStyle:{font:'Roboto', fontSize:10.5, lineHeight:1.16, color:'#202e37'},
    styles:{
      section:{fontSize:13, bold:true, color:accent, margin:[0,9,0,6]},
      company:{fontSize:11, bold:true, color:ink},
    },
    content:[
      {text:doc.name, bold:true, fontSize:24, color:ink},
      {text:doc.title, fontSize:13, color:accent, margin:[0,1,0,5]},
      {text:doc.links.flatMap(({label,url},i) => [
        ...(i ? ['   ·   '] : []), {text:label, link:url, color:accent, decoration:'underline'},
      ])},
      {text:doc.relocation, margin:[0,2,0,9]},
      {canvas:[{type:'line', x1:0, y1:0, x2:515, y2:0, lineWidth:0.7, lineColor:'#a5bdc6'}], margin:[0,0,0,8]},
      {text:doc.summary, lineHeight:1.2, margin:[0,0,0,4]},
      heading('Core technical skills'),
      ...Object.entries(doc.skills).map(([skill,items]) => ({text:[{text:skill, bold:true},'  ·  '+items], margin:[0,0,0,2]})),
      heading('Selected engineering highlights'),
      bullets(doc.highlights),
      heading('Professional experience'),
      ...jobs(doc.recent,13),
      {...heading('Earlier experience'), pageBreak:'before', margin:[0,0,0,6]},
      ...jobs(doc.earlier,9),
      heading('Selected open-source projects'),
      ...doc.projects.map(item => ({
        unbreakable:true, margin:[0,0,0,6],
        stack:[{text:item.name, link:item.url, style:'company', color:accent, decoration:'underline'},bullets(item.bullets)],
      })),
      heading('Education and languages'),
      ...doc.education.map(item => ({
        text:[{text:item.institution, bold:true}, '  ·  '+item.year+'\n'+item.program], margin:[0,0,0,3],
      })),
      ...(doc.languages ? [{text:[{text:'Languages',bold:true},'  ·  '+doc.languages]}] : []),
    ],
  };
}
