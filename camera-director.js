// Events preempt quiet touring. Equal-priority events keep the current shot readable.
export class CameraDirector{
 constructor(){this.shot=null;this.queue=[];this.nextTour=12;this.auto=true;this.lastId=null;this.reason='Toàn cảnh';this.seed=42;}
 request(id,kind,t){const priority=kind==='big-fish'?3:kind==='join'?2:1,duration=kind==='big-fish'?10:kind==='join'?10:8;
 if(this.shot?.id===id&&this.shot.priority>=priority)return;
 const event={id,kind,priority,until:t+duration,expires:t+30};
 if(!this.shot||this.shot.until<=t||priority>this.shot.priority){this.shot=event;this.lastId=id;}else{this.queue=this.queue.filter(e=>e.id!==id);this.queue.push(event);}
 }
 tick(t,players){if(!this.auto)return null;if(this.shot&&t>=this.shot.until)this.shot=null;
 if(!this.shot){this.queue=this.queue.filter(e=>e.expires>t&&players.some(p=>p.id===e.id));this.queue.sort((a,b)=>b.priority-a.priority);const e=this.queue.shift();if(e){e.until=t+10;this.shot=e;this.lastId=e.id;}}
 if(!this.shot&&t>=this.nextTour&&players.length){this.seed=(this.seed*1664525+1013904223)>>>0;const choices=players.filter(p=>p.id!==this.lastId);const p=(choices.length?choices:players)[this.seed%(choices.length||players.length)];this.request(p.id,'tour',t);this.nextTour=t+16;}
 this.reason=this.shot?({'join':'Người mới đến bến','big-fish':'Cá lớn cắn câu','tour':'Dạo bến câu'}[this.shot.kind]):'Toàn cảnh';return this.shot;}
 overview(t){this.shot=null;this.queue=[];this.nextTour=t+16;this.reason='Toàn cảnh';}
}
