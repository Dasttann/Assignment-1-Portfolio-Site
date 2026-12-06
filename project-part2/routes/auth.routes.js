const express=require('express'); const c=require('../controllers/auth.controller'); const {auth}=require('../middleware/auth'); const r=express.Router();
r.post('/signup',c.signup); r.post('/signin',c.signin); r.get('/signout',c.signout); r.get('/me',auth,c.me); module.exports=r;
