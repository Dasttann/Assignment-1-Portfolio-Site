const jwt=require('jsonwebtoken'); const User=require('../models/User');
const sign=u=>jwt.sign({id:u._id,email:u.email,role:u.role},process.env.JWT_SECRET,{expiresIn:'2h'});
exports.signup=async(req,res,next)=>{try{const{name,email,password}=req.body;if(!name||!email||!password)return res.status(400).json({message:'name, email and password are required'});if(await User.findOne({email:email.toLowerCase()}))return res.status(409).json({message:'Email already registered'});const u=await User.create({name,email,password,role:'user'});res.status(201).json({user:u,token:sign(u)});}catch(e){e.status=400;next(e)}};
exports.signin=async(req,res,next)=>{try{const{email,password}=req.body;const u=await User.findOne({email:(email||'').toLowerCase()});if(!u||!(await u.comparePassword(password||'')))return res.status(401).json({message:'Invalid email or password'});res.json({user:u,token:sign(u)});}catch(e){next(e)}};
exports.signout=(req,res)=>res.json({message:'Signed out'});
exports.me=async(req,res,next)=>{try{const u=await User.findById(req.user.id);if(!u)return res.status(404).json({message:'User not found'});res.json(u);}catch(e){next(e)}};
