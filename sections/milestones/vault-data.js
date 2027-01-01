// The Vault reuses existing archive thumbnails and the genuine certificate
// scans. Edit the canonical record in the archive or certificate data file.
import {milestones} from './data.js';
import {archive} from '../archive/data.js';
const paper={Motion:'#92cafa',Games:'#ffca55',Tools:'#96d6be'};
const projects=archive.filter(([id])=>id!=='portrait').map(([id,title,category,repo,details])=>({
 id,kind:'project',title,label:({f1:'F1 Scroll',zen:'Zen Snake',owl:'Tracking Owl',chess:'Chess',night:'Night Junction',code:'Morse Code',python:'Python Roadmap',meridian:'Meridian'})[id]??title,
 stamp:category+' project',paper:paper[category]??'#ffc400',category,details,projectRepo:repo,image:'assets/'+id+'.webp'
}));
const certificates=milestones.map(m=>({...m,kind:m.image?'certificate':'activity'}));
// Lead with the newest credentials, then interleave experiments and awards.
const sequence=[
 certificates[0],certificates[1],projects.find(p=>p.id==='f1'),certificates[2],
 projects.find(p=>p.id==='zen'),projects.find(p=>p.id==='owl'),certificates[3],
 projects.find(p=>p.id==='chess'),certificates[4],projects.find(p=>p.id==='code'),
 projects.find(p=>p.id==='night'),certificates[5],projects.find(p=>p.id==='python'),
 projects.find(p=>p.id==='meridian')
].filter(Boolean);
export const vault=[...new Set([...sequence,...certificates,...projects])];
