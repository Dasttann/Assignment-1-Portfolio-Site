'use strict';
const canManage=(actor,target)=>Boolean(actor&&(actor.role==='admin'||String(actor.id)===String(target)));
const pick=(body,fields)=>Object.fromEntries(fields.filter(k=>Object.hasOwn(body||{},k)).map(k=>[k,body[k]]));
const userFields=(body,admin=false)=>pick(body,admin?['name','email','password','role']:['name','email','password']);
module.exports={canManage,pick,userFields};
