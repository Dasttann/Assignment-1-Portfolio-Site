const User=require('../models/User');const {canManage,userFields}=require('../policy');const mongoose=require('mongoose');
const lookup=async(req,res)=>{if(!mongoose.isValidObjectId(req.params.id)){res.status(400).json({message:'Invalid ID'});return null;}const u=await User.findById(req.params.id);if(!u)res.status(404).json({message:'User not found'});return u;};
const allowed=(req,res)=>{if(canManage(req.user,req.params.id))return true;res.status(403).json({message:'Not authorized'});return false;};
exports.list=async(req,res,next)=>{try{res.json(await User.find().select('name role').sort({name:1}));}catch(e){next(e)}};
exports.get=async(req,res,next)=>{try{if(!allowed(req,res))return;const u=await lookup(req,res);if(u)res.json(u);}catch(e){next(e)}};
exports.create=async(req,res,next)=>{try{const u=await User.create(userFields(req.body,true));res.status(201).json(u);}catch(e){next(e)}};
exports.update=async(req,res,next)=>{try{if(!allowed(req,res))return;const u=await lookup(req,res);if(!u)return;const data=userFields(req.body,req.user.role==='admin');if(!data.password)delete data.password;if(String(u._id)===String(req.user.id))delete data.role;Object.assign(u,data);await u.save();res.json(u);}catch(e){next(e)}};
exports.remove=async(req,res,next)=>{try{if(!allowed(req,res))return;const u=await lookup(req,res);if(!u)return;if(u.role==='admin')return res.status(400).json({message:'Administrator accounts cannot be deleted through the UI'});await u.deleteOne();res.json({message:'Deleted'});}catch(e){next(e)}};
