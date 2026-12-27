// Both the homepage and the Hub use the same local registry.
for(const project of catalog.items.filter(p=>p.steps)){
 const link=document.createElement('a')
 link.href='#projekt/'+project.slug
 const label=document.createElement('em')
 label.textContent=project.tag
 link.append(project.name,label,'↗')
 document.querySelector('#projects').append(link)
}
if(location.protocol==='file:'){
 for(const link of document.links){
  if(!link.hash&&link.protocol==='file:'&&link.pathname.endsWith('/'))link.pathname+='index.html'
 }
}
