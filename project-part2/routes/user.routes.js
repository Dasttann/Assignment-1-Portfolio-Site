const express=require('express');const c=require('../controllers/user.controller');const {auth,adminOnly}=require('../middleware/auth');const r=express.Router();
r.use(auth);r.get('/',c.list);r.post('/',adminOnly,c.create);r.get('/:id',c.get);r.put('/:id',c.update);r.delete('/:id',c.remove);module.exports=r;
