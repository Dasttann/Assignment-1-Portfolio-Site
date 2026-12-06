const test=require('node:test'),assert=require('node:assert/strict');const {canManage,pick,userFields}=require('../policy');
test('admin may manage another account',()=>assert.equal(canManage({id:'1',role:'admin'},'2'),true));
test('user can manage own profile',()=>assert.equal(canManage({id:'1',role:'user'},'1'),true));
test('user cannot manage another account',()=>assert.equal(canManage({id:'1',role:'user'},'2'),false));
test('guest cannot manage accounts',()=>assert.equal(canManage(null,'1'),false));
test('non-admin cannot escalate privileges',()=>assert.deepEqual(userFields({name:'D',role:'admin',email:'d@example.com',_id:'x'}),{name:'D',email:'d@example.com'}));
test('admin can assign roles but cannot override IDs',()=>assert.deepEqual(userFields({role:'user',_id:'x'},true),{role:'user'}));
test('payload strips MongoDB operator',()=>assert.deepEqual(pick({title:'Project',$set:{role:'admin'}},['title']),{title:'Project'}));
