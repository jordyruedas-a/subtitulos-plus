const A=require('../arreglos.js');
console.log(A.signosApertura('Ni siquiera podrás aplastar una hormiga... con un puñetazo así!'),'|',A.signosApertura('¡Ni siquiera podrás aplastar una hormiga... con un puñetazo así!'));
console.log(A.prepararTexto('Wh-Why did they start?'),A.arreglar('Wh-Why did they start?','¿Por qué empezaron?',1));
const n=new Set();A.aprenderNombres(["Time to scram, Takemitchy!","Don't underestimate Pah-chin, Hanagaki.","Toman belongs to me.","The conflict between Toman and Moebius","on August 3rd"],n);console.log([...n]);
console.log(A.respetarNombres('Takemitchy!','¡Tomamitchy!',n),A.respetarNombres('Hanagaki','hanagaki',n),A.respetarNombres("Toman's finished.",'Tomán ha terminado.',n),A.arreglar('Really?','¿En realidad?',0,n));
