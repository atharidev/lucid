import {createRequire} from 'module';const sharp=createRequire('/Users/adam/claude code projects/project-apex/')('sharp');
const [out,cols,w,...f]=process.argv.slice(2);const m=await sharp(f[0]).metadata(),h=Math.round(w*m.height/m.width),c=[];for(const [i,n] of f.entries())c.push({input:await sharp(n).resize(+w,h).toBuffer(),left:w*(i%cols),top:h*Math.floor(i/cols)});
await sharp({create:{width:w*cols,height:h*Math.ceil(f.length/cols),channels:3,background:'#000'}}).composite(c).jpeg({quality:87}).toFile(out);
